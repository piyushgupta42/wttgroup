
import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import Office from "../../../../models/Office";

const defaultOffices = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Chennai",
  "Hyderabad",
  "Kolkata",
];

export async function POST() {
  try {
    // Admin mutations are gated by the signed session in src/proxy.ts.

    await connectDB();

    const existing = await Office.find({
      city: { $in: defaultOffices },
    }).select("city");

    const existingCities = new Set(
      existing.map((office) => office.city)
    );

    const missing = defaultOffices
      .filter((city) => !existingCities.has(city))
      .map((city) => ({
        city,
        country: "India",
        address: "Address to be configured",
        latitude: null,
        longitude: null,
        mapUrl: "",
        email: "",
        phone: "",
        displayOrder: defaultOffices.indexOf(city) + 1,
        isActive: false,
      }));

    if (missing.length > 0) {
      await Office.insertMany(missing);
    }

    return NextResponse.json({
      success: true,
      message: "Default offices initialized.",
      created: missing.length,
      total: defaultOffices.length,
    });
  } catch (error) {
    console.error("Office Seed Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to initialize offices.",
      },
      { status: 500 }
    );
  }
}
