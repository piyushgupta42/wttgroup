
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import AboutPage from "../../../models/AboutPage";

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

function validateAboutPage(body: Record<string, unknown>) {
  if (!body || typeof body !== "object") {
    return "Invalid request body.";
  }

  if (!body.hero || !body.whyWtt || !body.leadership) {
    return "Hero, Why WTT and Leadership sections are required.";
  }

  if (!Array.isArray(body.principles)) {
    return "Principles must be an array.";
  }

  const leadership = body.leadership as Record<string, unknown>;
  if (!Array.isArray(leadership.leaders)) {
    return "Leadership members must be an array.";
  }

  return null;
}

// GET: Fetch About page content
export async function GET() {
  try {
    await connectDB();

    let aboutPage = await AboutPage.findOne({ slug: "about" }).lean();

    if (!aboutPage) {
      aboutPage = await AboutPage.create(DEFAULT_ABOUT_PAGE);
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

// PUT: Update About page content
export async function PUT(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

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

    const updatedData = {
      hero: {
        eyebrow: String(body.hero.eyebrow ?? ""),
        headingLine1: String(body.hero.headingLine1 ?? ""),
        headingLine2: String(body.hero.headingLine2 ?? ""),
        headingLine3: String(body.hero.headingLine3 ?? ""),
        scrollTarget: String(body.hero.scrollTarget ?? "why-wtt"),
        footerText: String(body.hero.footerText ?? ""),
        isActive: body.hero.isActive !== false,
      },

      whyWtt: {
        headingLine1: String(body.whyWtt.headingLine1 ?? ""),
        headingLine2: String(body.whyWtt.headingLine2 ?? ""),
        headingLine3: String(body.whyWtt.headingLine3 ?? ""),
        beliefLabel: String(body.whyWtt.beliefLabel ?? ""),
        description: String(body.whyWtt.description ?? ""),
        signature: String(body.whyWtt.signature ?? ""),
        bottomLeft: String(body.whyWtt.bottomLeft ?? ""),
        bottomRight: String(body.whyWtt.bottomRight ?? ""),
        isActive: body.whyWtt.isActive !== false,
      },

      principles: body.principles.map(
        (item: Record<string, unknown>, index: number) => ({
          number: String(item.number ?? ""),
          title: String(item.title ?? ""),
          description: String(item.description ?? ""),
          displayOrder: Number(item.displayOrder ?? index + 1),
          isActive: item.isActive !== false,
        })
      ),

      leadership: {
        headingLine1: String(body.leadership.headingLine1 ?? ""),
        headingLine2: String(body.leadership.headingLine2 ?? ""),
        description: String(body.leadership.description ?? ""),
        closingStatement: String(
          body.leadership.closingStatement ?? ""
        ),
        isActive: body.leadership.isActive !== false,

        leaders: body.leadership.leaders.map(
          (leader: Record<string, unknown>, index: number) => ({
            name: String(leader.name ?? ""),
            image: String(leader.image ?? ""),
            linkedinUrl: String(leader.linkedinUrl ?? ""),
            displayOrder: Number(leader.displayOrder ?? index + 1),
            isActive: leader.isActive !== false,
          })
        ),
      },
    };

    const updatedPage = await AboutPage.findOneAndUpdate(
      { slug: "about" },
      {
        $set: updatedData,
        $setOnInsert: { slug: "about" },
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
