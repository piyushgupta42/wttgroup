
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Office from "../../../models/Office";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const admin = searchParams.get("admin") === "true";

    // admin=true reads are gated by the signed session in src/proxy.ts.
    const filter = admin ? {} : { isActive: true };

    const offices = await Office.find(filter)
      .sort({ displayOrder: 1, city: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: offices.length,
      data: offices,
    });
  } catch (error) {
    console.error("Offices GET Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch offices.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    await connectDB();

    const body = await request.json();

    const {
      city,
      country,
      address,
      latitude,
      longitude,
      mapUrl,
      email,
      phone,
      displayOrder,
      isActive,
    } = body;

    if (!city?.trim() || !address?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "City and address are required.",
        },
        { status: 400 }
      );
    }

    const validLatitude =
      latitude === null || latitude === undefined ||
      (Number.isFinite(Number(latitude)) &&
        Number(latitude) >= -90 &&
        Number(latitude) <= 90);

    const validLongitude =
      longitude === null || longitude === undefined ||
      (Number.isFinite(Number(longitude)) &&
        Number(longitude) >= -180 &&
        Number(longitude) <= 180);

    if (!validLatitude || !validLongitude) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid latitude or longitude.",
        },
        { status: 400 }
      );
    }

    if (
      (latitude === null || latitude === undefined) !==
      (longitude === null || longitude === undefined)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Provide both coordinates or leave both empty.",
        },
        { status: 400 }
      );
    }

    const office = await Office.create({
      city: city.trim(),
      country: country || "India",
      address: address.trim(),
      latitude: latitude == null ? null : Number(latitude),
      longitude: longitude == null ? null : Number(longitude),
      mapUrl: mapUrl || "",
      email: email || "",
      phone: phone || "",
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive ?? true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Office created successfully.",
        data: office,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Offices POST Error:", error);

    const duplicate =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000;

    return NextResponse.json(
      {
        success: false,
        message: duplicate
          ? "An office with this city already exists."
          : "Unable to create office.",
      },
      { status: duplicate ? 409 : 500 }
    );
  }
}
