
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Menu from "../../../models/Menu";

// GET MENUS
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const isAdmin =
      request.nextUrl.searchParams.get("admin") === "true";

    // IMPORTANT:
    // Protect admin requests with your existing server-side
    // authentication/session check before deploying.

    const filter = isAdmin ? {} : { isActive: true };

    const menus = await Menu.find(filter)
      .sort({ order: 1, createdAt: 1 })
      .lean()
      .exec();

    return NextResponse.json(
      {
        success: true,
        data: menus,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET MENUS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch menus",
      },
      { status: 500 }
    );
  }
}

// CREATE MENU

export async function POST(request: NextRequest) {
    try {
      await connectDB();

      const body = await request.json();

      const label =
        typeof body.label === "string" ? body.label.trim() : "";

      const href =
        typeof body.href === "string" ? body.href.trim() : "";

      const order = Number(body.order);
      const isActive = body.isActive !== false;

      // Step 3: Validate
      if (!label || label.length > 60) {
        return NextResponse.json(
          { success: false, message: "Invalid menu label" },
          { status: 400 }
        );
      }

      if (
        !href ||
        href.length > 300 ||
        !href.startsWith("/") ||
        href.startsWith("//")
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid menu URL" },
          { status: 400 }
        );
      }

      if (!Number.isSafeInteger(order) || order < 1) {
        return NextResponse.json(
          { success: false, message: "Invalid menu order" },
          { status: 400 }
        );
      }

      // Step 4: Check duplicates
      const existing = await Menu.findOne({
        $or: [{ label }, { href }],
      }).exec();

      if (existing) {
        return NextResponse.json(
          {
            success: false,
            message: "Menu name or URL already exists",
          },
          { status: 409 }
        );
      }

      // Step 5: Generate menu number
      const count = await Menu.countDocuments();

      const menu = await Menu.create({
        number: String(count + 1).padStart(2, "0"),
        label,
        href,
        order,
        isActive,
      });

      return NextResponse.json(
        {
          success: true,
          message: "Menu created successfully",
          data: menu,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error("[POST /api/menus] ERROR:", error);

      const message =
        error instanceof Error ? error.message : "Unknown server error";

      return NextResponse.json(
        {
          success: false,
          message:
            process.env.NODE_ENV === "development"
              ? message
              : "Failed to create menu",
        },
        { status: 500 }
      );
    }
  }
