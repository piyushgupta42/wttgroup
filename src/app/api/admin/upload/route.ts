import { NextResponse } from "next/server";
import { apiError, apiSuccess } from "../../../../lib/api-response";
import { ImageUploadError, saveUploadedImage } from "../../../../lib/uploads/save-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const image = await saveUploadedImage(request, {
      allowedFolders: ["home", "general"],
      defaultFolder: "home",
    });
    return apiSuccess({ path: image.path }, 201);
  } catch (error) {
    console.error("Admin image upload error:", error);
    if (error instanceof ImageUploadError) return apiError(error.message, error.status);
    return NextResponse.json({ success: false, error: "Image upload failed." }, { status: 500 });
  }
}
