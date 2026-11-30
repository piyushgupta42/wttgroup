
import { NextRequest, NextResponse } from "next/server";
import {connectDB} from "../../../lib/mongodb";
import Footer from "../../../models/Footer";

// GET FOOTER
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const isAdmin =
      request.nextUrl.searchParams.get("admin") === "true";

    const footer = await Footer.findOne(
      isAdmin ? {} : { isActive: true }
    )
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: footer,
    });
  } catch (error) {
    console.error("FOOTER GET ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch footer" },
      { status: 500 }
    );
  }
}

// CREATE FOOTER
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const existingFooter = await Footer.findOne();

    if (existingFooter) {
      return NextResponse.json(
        {
          success: false,
          message: "Footer already exists. Please update it.",
        },
        { status: 409 }
      );
    }

    const footer = await Footer.create(body);

    return NextResponse.json(
      {
        success: true,
        message: "Footer created successfully",
        data: footer,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("FOOTER POST ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create footer" },
      { status: 500 }
    );
  }
}
