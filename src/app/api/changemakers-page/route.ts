import { NextResponse } from "next/server";

import { connectDB } from "../../../lib/mongodb";
import ChangemakersPage from "../../../models/ChangemakersPage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_HERO = {
  eyebrow: "WTT / THE CHANGEMAKERS",
  headingLine1: "THE PEOPLE",
  headingLine2: "WHO",
  headingLine3: "WALK THE TALK.",
  description:
    "A collective of thinkers, creators and doers shaping ideas into meaningful impact.",
  buttonText: "MEET THE CHANGEMAKERS",
  buttonTarget: "#team",
  watermark: "WTT",
  cardEyebrow: "One Team",
  cardStatement1: "One Team",
  cardStatement2: "One Vision",
  cardStatement3: "One Promise.",
  cardHeading1: "Changemakers",
  cardHeading2: "Creating",
  cardHeading3: "Impact.",
  cardFooter: "WALK THE TALK",
  floatingLabel: "Our Force",
  floatingValue: "ONE",
  isActive: true,
  teamMembersTitle1: "CHANGE",
  teamMembersTitle2: "MAKERS",
  teamMembersDescription:
    "From strategy and creativity to client partnerships and on-ground execution, it takes committed people working together to bring every campaign to life. Meet the team that puts the WTT promise into action, every single day.",
};

const STRING_FIELDS = [
  "eyebrow",
  "headingLine1",
  "headingLine2",
  "headingLine3",
  "description",
  "buttonText",
  "buttonTarget",
  "watermark",
  "cardEyebrow",
  "cardStatement1",
  "cardStatement2",
  "cardStatement3",
  "cardHeading1",
  "cardHeading2",
  "cardHeading3",
  "cardFooter",
  "floatingLabel",
  "floatingValue",
  "teamMembersTitle1",
  "teamMembersTitle2",
  "teamMembersDescription"
] as const;

function jsonError(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status }
  );
}

// GET HERO CONTENT
export async function GET() {
    try {
      await connectDB();

      const existingPage = await ChangemakersPage.findOne({
        slug: "changemakers",
      }).lean();

      if (existingPage) {
        return NextResponse.json({
          success: true,
          data: existingPage.hero || DEFAULT_HERO,
        });
      }

      const newPage = await ChangemakersPage.create({
        slug: "changemakers",
        hero: DEFAULT_HERO,
      });

      return NextResponse.json({
        success: true,
        data: newPage.hero,
      });
    } catch (error) {
      console.error("GET /api/changemakers-page error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to fetch Changemakers page content.",
        },
        { status: 500 }
      );
    }
  }

// UPDATE HERO CONTENT
export async function PUT(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    if (!body || !body.hero || typeof body.hero !== "object") {
      return jsonError("Hero content is required.", 400);
    }

    const incomingHero = body.hero;
    const cleanHero: Record<string, string | boolean> = {};

    for (const field of STRING_FIELDS) {
      if (incomingHero[field] !== undefined) {
        if (typeof incomingHero[field] !== "string") {
          return jsonError(`${field} must be a text value.`, 400);
        }

        cleanHero[field] = incomingHero[field].trim();
      }
    }

    if (incomingHero.isActive !== undefined) {
      if (typeof incomingHero.isActive !== "boolean") {
        return jsonError("isActive must be true or false.", 400);
      }

      cleanHero.isActive = incomingHero.isActive;
    }

    const page = await ChangemakersPage.findOneAndUpdate(
      { slug: "changemakers" },
      {
        $set: {
          hero: {
            ...DEFAULT_HERO,
            ...cleanHero,
          },
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    return NextResponse.json({
      success: true,
      message: "Changemakers hero section updated successfully.",
      data: page?.hero || DEFAULT_HERO,
    });
  } catch (error) {
    console.error("PUT /api/changemakers-page error:", error);

    return jsonError(
      "Unable to update Changemakers hero section.",
      500
    );
  }
}
