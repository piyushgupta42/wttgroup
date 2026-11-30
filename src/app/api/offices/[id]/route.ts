
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../../lib/mongodb";
import Office from "../../../../models/Office";

type Context = {
  params: Promise<{ id: string }>;
};

export async function PUT(
  request: Request,
  { params }: Context
) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid office ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const body = await request.json();

    const allowedFields = [
      "city",
      "country",
      "address",
      "latitude",
      "longitude",
      "mapUrl",
      "email",
      "phone",
      "displayOrder",
      "isActive",
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if ("latitude" in updateData) {
      updateData.latitude =
        updateData.latitude === null
          ? null
          : Number(updateData.latitude);
    }

    if ("longitude" in updateData) {
      updateData.longitude =
        updateData.longitude === null
          ? null
          : Number(updateData.longitude);
    }

    if (
      ("latitude" in updateData &&
        updateData.latitude === null) !==
      ("longitude" in updateData &&
        updateData.longitude === null)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Both coordinates must be provided or cleared.",
        },
        { status: 400 }
      );
    }

    const office = await Office.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!office) {
      return NextResponse.json(
        { success: false, message: "Office not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Office updated successfully.",
      data: office,
    });
  } catch (error) {
    console.error("Office PUT Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update office.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid office ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const office = await Office.findByIdAndDelete(id);

    if (!office) {
      return NextResponse.json(
        { success: false, message: "Office not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Office deleted successfully.",
    });
  } catch (error) {
    console.error("Office DELETE Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete office.",
      },
      { status: 500 }
    );
  }
}
