
import { NextResponse } from "next/server";
import {
  apiError,
  apiSuccess,
} from "../../../../lib/api-response";
import {
  ImageUploadError,
  saveUploadedImage,
} from "../../../../lib/uploads/save-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return apiSuccess({
    message: "Team image upload API is working.",
  });
}

export async function POST(request: Request) {
  try {
    const image = await saveUploadedImage(request, {
      allowedFolders: ["changemakers"],
      defaultFolder: "changemakers",
    });

    return apiSuccess(
      {
        message: "Image uploaded successfully.",
        data: {
          imageUrl: image.path,
          filename: image.filename,
        },
      },
      201
    );
  } catch (error) {
    console.error("Team image upload API error:", error);

    if (error instanceof ImageUploadError) {
      return apiError(error.message, error.status);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Image upload failed on the server.",
      },
      { status: 500 }
    );
  }
}
