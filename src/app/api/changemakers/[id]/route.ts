
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "../../../../lib/mongodb";
import TeamMember from "../../../../models/TeamMember";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

// GET SINGLE TEAM MEMBER
export async function GET(
  request: Request,
  { params }: Context
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid team member ID.",
        },
        { status: 400 }
      );
    }

    const member = await TeamMember.findById(id);

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Team member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: member,
    });
  } catch (error) {
    console.error("GET Team Member Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch team member.",
      },
      { status: 500 }
    );
  }
}

// UPDATE TEAM MEMBER
export async function PUT(
  request: Request,
  { params }: Context
) {
  try {
    await connectDB();

    // Admin mutations are gated by the signed session in src/proxy.ts.

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid team member ID.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const {
      name,
      role,
      image,
      linkedinUrl,
      displayOrder,
      isActive,
    } = body;

    if (
      !name?.trim() ||
      !role?.trim() ||
      !image?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Name, role and image are required.",
        },
        { status: 400 }
      );
    }

    if (
      linkedinUrl &&
      !/^https:\/\/(www\.)?linkedin\.com\//i.test(linkedinUrl)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid LinkedIn URL.",
        },
        { status: 400 }
      );
    }

    const member = await TeamMember.findByIdAndUpdate(
      id,
      {
        $set: {
          name: name.trim(),
          role: role.trim(),
          image: image.trim(),
          linkedinUrl: linkedinUrl?.trim() || "",
          displayOrder: Number(displayOrder) || 0,
          isActive: isActive !== false,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Team member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Team member updated successfully.",
      data: member,
    });
  } catch (error) {
    console.error("UPDATE Team Member Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update team member.",
      },
      { status: 500 }
    );
  }
}

// DELETE TEAM MEMBER
export async function DELETE(
  request: Request,
  { params }: Context
) {
  try {
    await connectDB();

    // Admin mutations are gated by the signed session in src/proxy.ts.

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid team member ID.",
        },
        { status: 400 }
      );
    }

    const member = await TeamMember.findByIdAndDelete(id);

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Team member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Team member deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE Team Member Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete team member.",
      },
      { status: 500 }
    );
  }
}
