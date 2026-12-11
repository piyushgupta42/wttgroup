
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import AboutPage from "../../../models/AboutPage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_ABOUT_PAGE = {
  slug: "about",

  hero: {
    eyebrow: "WTT / ABOUT US",
    headingLine1: "TALK IS EASY",
    headingLine2: "THE WALK IS",
    headingLine3: "WHAT COUNTS",
    scrollTarget: "why-wtt",
    footerText: "",
    isActive: true,
  },

  whyWtt: {
    headingLine1: "OUR THINKING",
    headingLine2: "DEFINES US.",
    headingLine3: "OUR ACTIONS PROVE US.",
    beliefLabel: "Our Belief",
    description:
      "At WTT, we believe that great ideas deserve meaningful action. We bring creativity, technology and strategic thinking together to create experiences that make a difference. Our approach is rooted in collaboration, innovation and a commitment to delivering what we promise.",
    signature: "Walk The Talk",
    bottomLeft: "Creativity. Technology. Excellence. Trust.",
    bottomRight: "Where actions speak louder",
    isActive: true,
  },

  principles: [
    {
      number: "01",
      title: "Creativity Without Convention",
      description:
        "We challenge conventional thinking and bring fresh perspectives to every idea.",
      displayOrder: 1,
      isActive: true,
    },
    {
      number: "02",
      title: "Technology With Purpose",
      description:
        "We use technology meaningfully to create smarter and more impactful experiences.",
      displayOrder: 2,
      isActive: true,
    },
    {
      number: "03",
      title: "Excellence in Every Execution",
      description:
        "We believe every detail matters and every execution should reflect our commitment to quality.",
      displayOrder: 3,
      isActive: true,
    },
    {
      number: "04",
      title: "Relationships Built on Trust",
      description:
        "We build lasting relationships through transparency, accountability and mutual respect.",
      displayOrder: 4,
      isActive: true,
    },
  ],

  leadership: {
    headingLine1: "The Minds",
    headingLine2: "Behind The Promise.",
    description:
      "Different strengths, and a shared belief in doing things right.",
    closingStatement:
      "Leadership is not about setting the direction alone. It's about building a team that moves forward together.",
    isActive: true,

    leaders: [
      {
        name: "Nikhil Verma",
        image: "/images/leader/nikhil-verma.jpg",
        linkedinUrl: "",
        displayOrder: 1,
        isActive: true,
      },
      {
        name: "Rajat Sikder",
        image: "/images/leader/rajat-sikhdar.jpg",
        linkedinUrl: "",
        displayOrder: 2,
        isActive: true,
      },
      {
        name: "Vipul Mehta",
        image: "/images/leader/vipul-mehta.jpg",
        linkedinUrl: "",
        displayOrder: 3,
        isActive: true,
      },
      {
        name: "Hardeep Singh",
        image: "/images/leader/hardeep-singh.jpg",
        linkedinUrl: "",
        displayOrder: 4,
        isActive: true,
      },
    ],
  },
};

// Check whether a value is a plain object.
function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Safely convert values to strings.
function safeString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

// Safely convert values to numbers.
function safeNumber(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

// Validate request body.
function validateAboutPage(body: unknown): string | null {
  if (!isRecord(body)) {
    return "Invalid request body.";
  }

  if (
    !isRecord(body.hero) ||
    !isRecord(body.whyWtt) ||
    !isRecord(body.leadership)
  ) {
    return "Hero, Why WTT and Leadership sections are required.";
  }

  if (!Array.isArray(body.principles)) {
    return "Principles must be an array.";
  }

  if (!Array.isArray(body.leadership.leaders)) {
    return "Leadership members must be an array.";
  }

  if (!body.principles.every(isRecord)) {
    return "Each principle must be a valid object.";
  }

  if (!body.leadership.leaders.every(isRecord)) {
    return "Each leadership member must be a valid object.";
  }

  return null;
}

// GET: Fetch About page content.
export async function GET() {
  try {
    await connectDB();

    const existingPage = await AboutPage.findOne({
      slug: "about",
    }).lean();

    let aboutPage = existingPage;

    // Create default content if it does not exist.
    if (!aboutPage) {
      const createdPage = await AboutPage.create(DEFAULT_ABOUT_PAGE);
      aboutPage = createdPage.toObject();
    }

    return NextResponse.json(
      {
        success: true,
        data: aboutPage,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/about-page error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch About page content.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update About page content.
export async function PUT(request: Request) {
  try {
    await connectDB();

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    const validationError = validateAboutPage(body);

    if (validationError) {
      return NextResponse.json(
        {
          success: false,
          message: validationError,
        },
        { status: 400 }
      );
    }
    const data = body as Record<string, unknown>;
    // Validation ensures these are objects and arrays.
    const hero = data.hero as Record<string, unknown>;
    const whyWtt = data.whyWtt as Record<string, unknown>;
    const leadership = data.leadership as Record<string, unknown>;
    
    const principles = data.principles as Record<string, unknown>[];
    const leaders = leadership.leaders as Record<string, unknown>[];

    const updatedData = {
      hero: {
        eyebrow: safeString(hero.eyebrow),
        headingLine1: safeString(hero.headingLine1),
        headingLine2: safeString(hero.headingLine2),
        headingLine3: safeString(hero.headingLine3),
        scrollTarget: safeString(hero.scrollTarget, "why-wtt"),
        footerText: safeString(hero.footerText),
        isActive: hero.isActive !== false,
      },

      whyWtt: {
        headingLine1: safeString(whyWtt.headingLine1),
        headingLine2: safeString(whyWtt.headingLine2),
        headingLine3: safeString(whyWtt.headingLine3),
        beliefLabel: safeString(whyWtt.beliefLabel),
        description: safeString(whyWtt.description),
        signature: safeString(whyWtt.signature),
        bottomLeft: safeString(whyWtt.bottomLeft),
        bottomRight: safeString(whyWtt.bottomRight),
        isActive: whyWtt.isActive !== false,
      },

      principles: principles.map((item, index) => ({
        number: safeString(item.number),
        title: safeString(item.title),
        description: safeString(item.description),
        displayOrder: safeNumber(item.displayOrder, index + 1),
        isActive: item.isActive !== false,
      })),

      leadership: {
        headingLine1: safeString(leadership.headingLine1),
        headingLine2: safeString(leadership.headingLine2),
        description: safeString(leadership.description),
        closingStatement: safeString(leadership.closingStatement),
        isActive: leadership.isActive !== false,

        leaders: leaders.map((leader, index) => ({
          name: safeString(leader.name),
          image: safeString(leader.image),
          linkedinUrl: safeString(leader.linkedinUrl),
          displayOrder: safeNumber(leader.displayOrder, index + 1),
          isActive: leader.isActive !== false,
        })),
      },
    };

    const updatedPage = await AboutPage.findOneAndUpdate(
      { slug: "about" },
      {
        $set: updatedData,
        $setOnInsert: {
          slug: "about",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    return NextResponse.json(
      {
        success: true,
        message: "About page content updated successfully.",
        data: updatedPage,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/about-page error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update About page content.",
      },
      { status: 500 }
    );
  }
}
