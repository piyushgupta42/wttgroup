
import { NextResponse } from "next/server";

import { connectDB } from "../../../lib/mongodb";
import TeamMember from "../../../models/TeamMember";

// GET TEAM MEMBERS
export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const admin = searchParams.get("admin") === "true";
    const search = (searchParams.get("search") || "").trim().slice(0, 80);

    const filter: Record<string, unknown> = {};

    // Public API only returns active members.
    if (!admin) {
      filter.isActive = true;
    }

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        {
          name: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          role: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    const members = await TeamMember.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    console.error("GET Changemakers Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch team members.",
      },
      { status: 500 }
    );
  }
}

// CREATE TEAM MEMBER
export async function POST(request: Request) {
  try {
    await connectDB();

    // Admin mutations are gated by the signed session in src/proxy.ts.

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
          message: "Please provide a valid LinkedIn URL.",
        },
        { status: 400 }
      );
    }

    const member = await TeamMember.create({
      name: name.trim(),
      role: role.trim(),
      image: image.trim(),
      linkedinUrl: linkedinUrl?.trim() || "",
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive !== false,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Team member created successfully.",
        data: member,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Changemakers Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create team member.",
      },
      { status: 500 }
    );
  }
}
