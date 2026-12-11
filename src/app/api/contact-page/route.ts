
import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "../../../lib/mongodb";
import ContactPage from "../../../models/ContactPage";

export const dynamic = "force-dynamic";

/* -----------------------------------------
   DEFAULT CONTACT PAGE CONTENT
----------------------------------------- */

const defaultContactPage = {
  slug: "contact",

  hero: {
    eyebrow: "CONTACT WTT GROUP",
    headingLine1: "LET'S",
    headingLine2: "TALK",
    headingLine3: "BUSINESS.",
    description:
      "Have a project in mind? Let's create something meaningful together.",
    footerText: "GOOD CONVERSATIONS START HERE.",
    mapLabel: "WTT NETWORK",
    mapDescription: "We are closer than you think.",
    scrollTarget: "contact-form",
    isActive: true,
  },

  connect: {
    eyebrow: "01 / LET'S CONNECT",
    headingLine1: "LET'S",
    headingLine2: "CONNECT.",
    description:
      "Whether you have a question, a project, or simply want to explore possibilities, we'd love to hear from you.",
    networkLabel: "OUR NETWORK",
    networkTitle: "A connected world.",
    networkDescription: "Find us across India.",
    emailLabel: "WRITE TO US",
    email: "hello@wttgroup.in",
    emailDescription: "We usually respond within 1–2 business days.",
    formEyebrow: "START A CONVERSATION",
    formHeading: "TELL US WHAT'S ON YOUR MIND.",
    formDescription:
      "Share a few details and our team will get back to you.",
    submitButtonText: "SEND ENQUIRY",
    successMessage: "Thank you for contacting WTT Group!",
    isActive: true,
  sixOfficesHeadingLine1: "SIX OFFICES.",
  sixOfficesHeadingLine2: "ONE OUTLOOK.",
  sixOfficesDescription:"Connected across cities, united by one vision.",
  ctaText:"DROP IN FOR A COFFEE.",
  },

  outlook: {
    eyebrow: "02 / OUR PRESENCE",
    headingLine1: "SIX OFFICES.",
    headingLine2: "ONE OUTLOOK.",
    description: "Connected across cities, united by one vision.",
    tagline: "LOCAL KNOWLEDGE. NATIONAL REACH.",
    footerText: "WALK THE TALK.",
    isActive: true,
  },

  seo: {
    title: "Contact Us | WTT Group",
    description: "Get in touch with WTT Group.",
    keywords: [],
    ogImage: "",
  },

  isPublished: true,
};

/* -----------------------------------------
   GET CONTACT PAGE
----------------------------------------- */

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const isAdmin =
      request.nextUrl.searchParams.get("admin") === "true";

    let contactPage = await ContactPage.findOne({
      slug: "contact",
    }).lean();

    // Create default content if it does not exist.
    if (!contactPage) {
      await ContactPage.create(defaultContactPage);
      contactPage = await ContactPage.findOne({ slug: "contact" }).lean();
    }

    if (!contactPage) {
      throw new Error("Contact page defaults could not be initialized.");
    }

    // Public users should only see published content.
    // Admin editor can retrieve unpublished content.
    if (!isAdmin && !contactPage.isPublished) {
      return NextResponse.json(
        {
          success: false,
          message: "Contact page is not published.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Contact page fetched successfully.",
        data: contactPage,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("GET CONTACT PAGE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch contact page content.",
      },
      { status: 500 }
    );
  }
}

/* -----------------------------------------
   UPDATE CONTACT PAGE
----------------------------------------- */

export async function PUT(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const allowedSections = [
      "hero",
      "connect",
      "outlook",
      "seo",
    ] as const;

    const updateData: Record<string, unknown> = {};

    // Accept only supported Contact Page sections.
    // for (const section of allowedSections) {
    //   if (body[section] !== undefined) {
    //     if (
    //       body[section] === null ||
    //       typeof body[section] !== "object" ||
    //       Array.isArray(body[section])
    //     ) {
    //       return NextResponse.json(
    //         {
    //           success: false,
    //           message: `Invalid ${section} section data.`,
    //         },
    //         { status: 400 }
    //       );
    //     }

    //     updateData[section] = body[section];
    //   }
    // }

    for (const section of allowedSections) {
      const sectionData = body[section];
    
      if (sectionData !== undefined) {
        if (
          sectionData === null ||
          typeof sectionData !== "object" ||
          Array.isArray(sectionData)
        ) {
          return NextResponse.json(
            {
              success: false,
              message: `Invalid ${section} section data.`,
            },
            { status: 400 }
          );
        }
    
        for (const [key, value] of Object.entries(sectionData)) {
          updateData[`${section}.${key}`] = value;
        }
      }
    }
    if (body.isPublished !== undefined) {
      if (typeof body.isPublished !== "boolean") {
        return NextResponse.json(
          {
            success: false,
            message: "isPublished must be a boolean.",
          },
          { status: 400 }
        );
      }

      updateData.isPublished = body.isPublished;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No valid Contact Page data was provided.",
        },
        { status: 400 }
      );
    }

    const updatedContactPage =
      await ContactPage.findOneAndUpdate(
        { slug: "contact" },
        {
          $set: updateData,
          $setOnInsert: {
            slug: "contact",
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
        message: "Contact page updated successfully.",
        data: updatedContactPage,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("UPDATE CONTACT PAGE ERROR:", error);
  
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unknown server error",
      },
      { status: 500 }
    );
  }
}
