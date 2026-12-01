
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "../../../../lib/mongodb";
import TeamMember from "../../../../models/TeamMember";

export async function PUT(request: Request) {
  try {
    await connectDB();

    // Admin mutations are gated by the signed session in src/proxy.ts.

    const body = await request.json();

    const { members } = body;

    if (!Array.isArray(members) || members.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide team member ordering.",
        },
        { status: 400 }
      );
    }

    // Validate all IDs and positions.
    const ids = members.map((member) => member.id);

    if (
      ids.some((id) => !mongoose.isValidObjectId(id)) ||
      new Set(ids).size !== ids.length
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or duplicate team member IDs.",
        },
        { status: 400 }
      );
    }

    if (
      members.some(
        (member) =>
          !Number.isInteger(member.displayOrder) ||
          member.displayOrder < 0
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid display order.",
        },
        { status: 400 }
      );
    }

    const operations = members.map((member) => ({
      updateOne: {
        filter: {
          _id: member.id,
        },
        update: {
          $set: {
            displayOrder: member.displayOrder,
          },
        },
      },
    }));

    const result = await TeamMember.bulkWrite(operations);

    return NextResponse.json({
      success: true,
      message: "Team members reordered successfully.",
      updatedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("REORDER Team Members Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to reorder team members.",
      },
      { status: 500 }
    );
  }
}
