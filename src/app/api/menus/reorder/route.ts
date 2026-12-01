import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import {connectDB} from "../../../../lib/mongodb";
import Menu from "../../../../models/Menu";

export async function PATCH(request: NextRequest) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    await connectDB();

    const body = await request.json();
    const { menuIds } = body;

    if (!Array.isArray(menuIds) || menuIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "Invalid menu order" },
        { status: 400 }
      );
    }

    if (
      !menuIds.every(
        (id: unknown) =>
          typeof id === "string" &&
          mongoose.Types.ObjectId.isValid(id)
      ) ||
      new Set(menuIds).size !== menuIds.length
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid or duplicate menu IDs" },
        { status: 400 }
      );
    }

    const currentMenus = await Menu.find()
      .select("_id")
      .lean();

    // Ensure the submitted list contains every menu exactly once.
    const currentIds = currentMenus
      .map((menu) => String(menu._id))
      .sort();

    const submittedIds = [...menuIds].sort();

    if (
      currentIds.length !== submittedIds.length ||
      currentIds.some((id, index) => id !== submittedIds[index])
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Menu list has changed. Refresh and try again.",
        },
        { status: 409 }
      );
    }

    const operations = menuIds.map(
      (id: string, index: number) => ({
        updateOne: {
          filter: { _id: new mongoose.Types.ObjectId(id) },
          update: {
            $set: {
              order: index + 1,
              number: String(index + 1).padStart(2, "0"),
            },
          },
        },
      })
    );

    await Menu.bulkWrite(operations);

    const menus = await Menu.find()
      .sort({ order: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      message: "Menu order updated successfully",
      data: menus,
    });
  } catch (error) {
    console.error("REORDER MENUS:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to reorder menus",
      },
      { status: 500 }
    );
  }
}