import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { readBoundedFormData, RequestBodyTooLargeError } from "../request-body";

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
  }
}

export async function saveUploadedImage(
  request: Request,
  options: { allowedFolders: readonly string[]; defaultFolder: string }
) {
  let formData: FormData;
  try {
    formData = await readBoundedFormData(request, MAX_MULTIPART_SIZE);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      throw new ImageUploadError("Image upload request is too large.", 413);
    }
    throw new ImageUploadError("Invalid image upload request.");
  }
  const file = formData.get("file");
  const requestedFolder = formData.get("folder");
  const folder = typeof requestedFolder === "string" ? requestedFolder : options.defaultFolder;

  if (!options.allowedFolders.includes(folder)) {
    throw new ImageUploadError("Invalid upload folder.");
  }
  if (!(file instanceof File) || file.size === 0) {
    throw new ImageUploadError("Choose an image to upload.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new ImageUploadError("Image size must not exceed 5 MB.", 413);
  }

  const extension = EXTENSIONS[file.type];
  if (!extension) {
    throw new ImageUploadError("Only JPG, PNG and WEBP images are allowed.", 415);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const isJpeg = extension === "jpg" && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = extension === "png" && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = extension === "webp" && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) {
    throw new ImageUploadError("The uploaded file is not a valid image.", 415);
  }

  const filename = `${randomUUID()}.${extension}`;
  const uploadRoot = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : path.join(process.cwd(), "public", "uploads");
  const directory = path.join(uploadRoot, folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), buffer);

  return { path: `/uploads/${folder}/${filename}`, filename };
}
