
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import {connectDB} from "../../../../lib/mongodb";
import Footer from "../../../../models/Footer";

type Context = {
  params: Promise<{ id: string }>;
};

// UPDATE FOOTER
export async function PUT(
  request: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid footer ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const footer = await Footer.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!footer) {
      return NextResponse.json(
        { success: false, message: "Footer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Footer updated successfully",
      data: footer,
    });
  } catch (error) {
    console.error("FOOTER UPDATE ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update footer" },
      { status: 500 }
    );
  }
}

// DELETE FOOTER
export async function DELETE(
  request: NextRequest,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid footer ID" },
        { status: 400 }
      );
    }

    const footer = await Footer.findByIdAndDelete(id);

    if (!footer) {
      return NextResponse.json(
        { success: false, message: "Footer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Footer deleted successfully",
    });
  } catch (error) {
    console.error("FOOTER DELETE ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete footer" },
      { status: 500 }
    );
  }
}
