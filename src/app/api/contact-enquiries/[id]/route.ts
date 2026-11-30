
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "../../../../lib/mongodb";
import ContactEnquiry from "../../../../models/ContactEnquiry";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

const allowedStatuses = [
  "new",
  "in-progress",
  "contacted",
  "closed",
] as const;

// Validation schema for updating an enquiry
const updateEnquirySchema = z
  .object({
    status: z
      .enum(allowedStatuses)
      .optional(),

    notes: z
      .string()
      .max(5000)
      .optional(),

    isArchived: z
      .boolean()
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.status !== undefined ||
      data.notes !== undefined ||
      data.isArchived !== undefined,
    {
      message: "At least one update field is required.",
    }
  );

// Validate MongoDB ObjectId
function validateEnquiryId(id: string) {
  return mongoose.isValidObjectId(id);
}

// PUT: Update enquiry status, notes or archive status
export async function PUT(
  request: Request,
  { params }: Context
) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    const { id } = await params;

    if (!validateEnquiryId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid enquiry ID.",
        },
        { status: 400 }
      );
    }

    // Parse request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    // Validate request data
    const validation = updateEnquirySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the submitted information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updateData = validation.data;

    // Connect MongoDB
    await connectDB();

    // Update enquiry
    const updatedEnquiry =
      await ContactEnquiry.findByIdAndUpdate(
        id,
        {
          $set: updateData,
        },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

    if (!updatedEnquiry) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: updateData.isArchived === true
        ? "Enquiry archived successfully."
        : updateData.isArchived === false
          ? "Enquiry restored successfully."
          : "Enquiry updated successfully.",

      data: {
        _id: String(updatedEnquiry._id),
        name: updatedEnquiry.name || "",
        mobile: updatedEnquiry.mobile || "",
        email: updatedEnquiry.email || "",
        message: updatedEnquiry.message || "",
        status: updatedEnquiry.status || "new",
        notes: updatedEnquiry.notes || "",
        isArchived: updatedEnquiry.isArchived === true,
        createdAt: updatedEnquiry.createdAt,
        updatedAt: updatedEnquiry.updatedAt,
      },
    });
  } catch (error) {
    console.error("Contact Enquiry PUT Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update enquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Permanently delete an enquiry
export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    const { id } = await params;

    if (!validateEnquiryId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid enquiry ID.",
        },
        { status: 400 }
      );
    }

    // Connect MongoDB
    await connectDB();

    // Permanently delete enquiry
    const deletedEnquiry =
      await ContactEnquiry.findByIdAndDelete(id);

    if (!deletedEnquiry) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Enquiry deleted permanently.",
      data: {
        id: String(deletedEnquiry._id),
      },
    });
  } catch (error) {
    console.error("Contact Enquiry DELETE Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete enquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}
