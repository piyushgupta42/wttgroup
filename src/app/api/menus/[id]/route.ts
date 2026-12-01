import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import {connectDB} from "../../../../lib/mongodb";
import Menu from "../../../../models/Menu";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// UPDATE MENU
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid menu ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const label = String(body.label || "").trim();
    const href = String(body.href || "").trim();
    const order = Number(body.order);

    if (
      !label ||
      label.length > 60 ||
      !href ||
      href.length > 300 ||
      !href.startsWith("/") ||
      href.startsWith("//") ||
      !Number.isSafeInteger(order) ||
      order < 0 ||
      typeof body.isActive !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid menu details" },
        { status: 400 }
      );
    }

    const duplicate = await Menu.findOne({
      _id: { $ne: id },
      $or: [{ label }, { href }],
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: "Menu name or URL already exists",
        },
        { status: 409 }
      );
    }

    const menu = await Menu.findByIdAndUpdate(
      id,
      {
        label,
        href,
        order,
        isActive: body.isActive,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!menu) {
      return NextResponse.json(
        { success: false, message: "Menu not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Menu updated successfully",
      data: menu,
    });
  } catch (error) {
    console.error("UPDATE MENU:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update menu" },
      { status: 500 }
    );
  }
}

// DELETE MENU
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid menu ID" },
        { status: 400 }
      );
    }

    const menu = await Menu.findByIdAndDelete(id);

    if (!menu) {
      return NextResponse.json(
        { success: false, message: "Menu not found" },
        { status: 404 }
      );
    }

    // Re-number remaining menu items
    const remainingMenus = await Menu.find().sort({ order: 1, _id: 1 });

    await Promise.all(
      remainingMenus.map((item, index) =>
        Menu.updateOne(
          { _id: item._id },
          { $set: { number: String(index + 1).padStart(2, "0") } }
        )
      )
    );

    return NextResponse.json({
      success: true,
      message: "Menu deleted successfully",
    });
  } catch (error) {
    console.error("DELETE MENU:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete menu" },
      { status: 500 }
    );
  }
}