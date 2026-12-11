
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import ContactEnquiry from "../../../models/ContactEnquiry";
import { sendContactEnquiryEmail } from "../../../lib/mailer";
import { z } from "zod";
import { readBoundedJson, RequestBodyTooLargeError } from "../../../lib/request-body";

export const runtime = "nodejs";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100).refine((value) => !/[\r\n\u0000-\u001f]/.test(value)),
  mobile: z.string().trim().regex(/^[+0-9 ()-]{10,16}$/),
  email: z.union([z.string().trim().email().max(150), z.literal("")]).optional(),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(),
});

const allowedStatuses = [
  "new",
  "in-progress",
  "contacted",
  "closed",
] as const;

// GET: Admin enquiry listing + dashboard statistics
export async function GET(request: Request) {
  try {
    // Admin reads are gated by the signed session in src/proxy.ts.

    await connectDB();

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";

    const page = Math.max(
      1,
      Number(searchParams.get("page")) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 10)
    );

    if (
      status !== "all" &&
      !allowedStatuses.includes(status as (typeof allowedStatuses)[number])
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid enquiry status." },
        { status: 400 }
      );
    }

    // Statistics always include all non-archived enquiries.
    const baseFilter = { isArchived: false };

    // Listing filter is affected by the selected status and search.
    const filter: Record<string, unknown> = {
      ...baseFilter,
    };

    if (status !== "all") {
      filter.status = status;
    }

    if (search) {
      const escaped = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { mobile: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { message: { $regex: escaped, $options: "i" } },
      ];
    }

    const [
      enquiries,
      filteredTotal,
      totalEnquiries,
      newEnquiries,
      inProgressEnquiries,
      contactedEnquiries,
      closedEnquiries,
    ] = await Promise.all([
      ContactEnquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      ContactEnquiry.countDocuments(filter),

      ContactEnquiry.countDocuments(baseFilter),

      ContactEnquiry.countDocuments({
        ...baseFilter,
        status: "new",
      }),

      ContactEnquiry.countDocuments({
        ...baseFilter,
        status: "in-progress",
      }),

      ContactEnquiry.countDocuments({
        ...baseFilter,
        status: "contacted",
      }),

      ContactEnquiry.countDocuments({
        ...baseFilter,
        status: "closed",
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: enquiries,
      stats: {
        total: totalEnquiries,
        new: newEnquiries,
        inProgress: inProgressEnquiries,
        contacted: contactedEnquiries,
        closed: closedEnquiries,
      },
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
    });
  } catch (error) {
    console.error("Contact Enquiry GET Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch enquiries.",
      },
      { status: 500 }
    );
  }
}

// POST: Public contact form submission
export async function POST(request: Request) {
  try {
    // Rate limiting: load Upstash only when configured.
    const hasUpstash =
      Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
      Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);

    if (hasUpstash) {
      const { contactRateLimit } = await import(
        "../../../lib/contact-rate-limit"
      );

      const forwardedFor = request.headers.get("x-forwarded-for");
      const ip =
        request.headers.get("x-real-ip")?.trim() ||
        forwardedFor?.split(",").at(-1)?.trim() ||
        "unknown";

      const { success: allowed } = await contactRateLimit.limit(ip);

      if (!allowed) {
        return NextResponse.json(
          {
            success: false,
            message: "Too many enquiries. Please try again later.",
          },
          { status: 429 }
        );
      }
    } else if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          success: false,
          message: "The enquiry service is temporarily unavailable.",
        },
        { status: 503 }
      );
    }

    let body: unknown;

    try {
      body = await readBoundedJson(request, 8 * 1024);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: error instanceof RequestBodyTooLargeError ? "Request is too large." : "Invalid request body." },
        { status: error instanceof RequestBodyTooLargeError ? 413 : 400 }
      );
    }

    // Honeypot protection
    if (
      typeof body === "object" &&
      body !== null &&
      "website" in body &&
      typeof body.website === "string" &&
      body.website.trim()
    ) {
      return NextResponse.json({
        success: true,
        message: "Your enquiry has been received successfully.",
      });
    }

    const validation = enquirySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your details and try again.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, mobile, email, message } = validation.data;

    await connectDB();

    const savedEnquiry = await ContactEnquiry.create({
      name,
      mobile,
      email: email || "",
      message,
      status: "new",
      isArchived: false,
      source: "website-contact-page",
    });

    let emailSent = false;

    try {
      await sendContactEnquiryEmail({
        name: savedEnquiry.name,
        mobile: savedEnquiry.mobile,
        email: savedEnquiry.email,
        message: savedEnquiry.message,
        enquiryId: String(savedEnquiry._id),
      });

      emailSent = true;
    } catch (emailError) {
      console.error("WTT enquiry email notification failed:", {
        message:
          emailError instanceof Error
            ? emailError.message
            : String(emailError),
        code:
          typeof emailError === "object" && emailError !== null && "code" in emailError
            ? emailError.code
            : undefined,
        responseCode:
          typeof emailError === "object" && emailError !== null && "responseCode" in emailError
            ? emailError.responseCode
            : undefined,
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your enquiry has been received successfully.",
        data: {
          id: String(savedEnquiry._id),
          emailSent,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact Enquiry POST Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit your enquiry. Please try again.",
      },
      { status: 500 }
    );
  }
}
