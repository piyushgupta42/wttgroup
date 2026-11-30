import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contentTypes: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const allowedFolders = new Set(["home", "general", "changemakers"]);

type RouteContext = {
  params: Promise<{ folder: string; filename: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { folder, filename } = await params;
  const extension = filename.split(".").at(-1)?.toLowerCase();

  if (
    !allowedFolders.has(folder) ||
    !/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(filename) ||
    !extension ||
    !contentTypes[extension]
  ) {
    return new NextResponse("Not found", { status: 404 });
  }

  const uploadRoot = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : path.join(process.cwd(), "public", "uploads");

  try {
    const image = await readFile(path.join(uploadRoot, folder, filename));
    return new NextResponse(image, {
      headers: {
        "Content-Type": contentTypes[extension],
        "Content-Length": String(image.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
