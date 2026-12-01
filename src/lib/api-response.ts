import { NextResponse } from "next/server";

export function apiSuccess(payload: Record<string, unknown> = {}, status = 200) {
  return NextResponse.json({ ...payload, success: true }, { status });
}

export function apiError(
  message: string,
  status = 400,
  details: Record<string, unknown> = {}
) {
  return NextResponse.json({ ...details, success: false, message }, { status });
}
