
import { randomUUID, createHash } from "node:crypto";
import {
  readBoundedFormData,
  RequestBodyTooLargeError,
} from "../request-body";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_MULTIPART_SIZE = MAX_FILE_SIZE + 128 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export class ImageUploadError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
    this.name = "ImageUploadError";
  }
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ImageUploadError(
      "Image storage is not configured on the server.",
      503
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function validateImage(buffer: Buffer, extension: string) {
  const isJpeg =
    extension === "jpg" &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  const isPng =
    extension === "png" &&
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );

  const isWebp =
    extension === "webp" &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  return isJpeg || isPng || isWebp;
}

export async function saveUploadedImage(
  request: Request,
  options: {
    allowedFolders: readonly string[];
    defaultFolder: string;
  }
) {
  let formData: FormData;

  try {
    formData = await readBoundedFormData(
      request,
      MAX_MULTIPART_SIZE
    );
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      throw new ImageUploadError(
        "Image upload request is too large.",
        413
      );
    }

    throw new ImageUploadError(
      "Invalid image upload request."
    );
  }

  const file = formData.get("file");
  const requestedFolder = formData.get("folder");

  const folder =
    typeof requestedFolder === "string"
      ? requestedFolder
      : options.defaultFolder;

  if (!options.allowedFolders.includes(folder)) {
    throw new ImageUploadError("Invalid upload folder.");
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new ImageUploadError("Choose an image to upload.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new ImageUploadError(
      "Image size must not exceed 5 MB.",
      413
    );
  }

  const extension = EXTENSIONS[file.type];

  if (!extension) {
    throw new ImageUploadError(
      "Only JPG, PNG and WEBP images are allowed.",
      415
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (!validateImage(buffer, extension)) {
    throw new ImageUploadError(
      "The uploaded file is not a valid image.",
      415
    );
  }

  const { cloudName, apiKey, apiSecret } =
    getCloudinaryConfig();

  const filename = randomUUID();
  const timestamp = Math.floor(Date.now() / 1000);

  const signatureString =
    `folder=${folder}` +
    `&public_id=${filename}` +
    `&timestamp=${timestamp}` +
    apiSecret;

  const signature = createHash("sha1")
    .update(signatureString)
    .digest("hex");

  const uploadData = new FormData();

  uploadData.append("file", file, `${filename}.${extension}`);
  uploadData.append("api_key", apiKey);
  uploadData.append("timestamp", String(timestamp));
  uploadData.append("folder", folder);
  uploadData.append("public_id", filename);
  uploadData.append("signature", signature);

  let response: Response;

  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadData,
        signal: AbortSignal.timeout(30000),
      }
    );
  } catch (error) {
    console.error("Cloudinary connection error:", error);

    throw new ImageUploadError(
      "Unable to connect to image storage. Please try again.",
      502
    );
  }

  const responseText = await response.text();

  let result: {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  try {
    result = JSON.parse(responseText);
  } catch {
    console.error(
      "Cloudinary returned an invalid response:",
      response.status
    );

    throw new ImageUploadError(
      "Image storage returned an invalid response.",
      502
    );
  }

  if (!response.ok || !result.secure_url) {
    console.error(
      "Cloudinary upload failed:",
      response.status,
      result.error?.message
    );

    throw new ImageUploadError(
      "Image upload failed. Please try again.",
      502
    );
  }

  return {
    path: result.secure_url,
    filename: result.public_id || filename,
  };
}
