
import mongoose, { Schema, Model } from "mongoose";

/* -----------------------------------------
   HERO SECTION
----------------------------------------- */

const HeroSchema = new Schema(
  {
    eyebrow: {
      type: String,
      default: "CONTACT WTT GROUP",
      trim: true,
    },
    headingLine1: {
      type: String,
      default: "LET'S",
      trim: true,
    },
    headingLine2: {
      type: String,
      default: "TALK",
      trim: true,
    },
    headingLine3: {
      type: String,
      default: "BUSINESS.",
      trim: true,
    },
    description: {
      type: String,
      default: "Have a project in mind? Let's create something meaningful together.",
      trim: true,
    },
    footerText: {
      type: String,
      default: "GOOD CONVERSATIONS START HERE.",
      trim: true,
    },
    mapLabel: {
      type: String,
      default: "WTT NETWORK",
      trim: true,
    },
    mapDescription: {
      type: String,
      default: "We are closer than you think.",
      trim: true,
    },
    scrollTarget: {
      type: String,
      default: "contact-form",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

/* -----------------------------------------
   LET'S CONNECT SECTION
----------------------------------------- */

const ConnectSchema = new Schema(
  {
    eyebrow: {
      type: String,
      default: "01 / LET'S CONNECT",
      trim: true,
    },
    headingLine1: {
      type: String,
      default: "LET'S",
      trim: true,
    },
    headingLine2: {
      type: String,
      default: "CONNECT.",
      trim: true,
    },
    description: {
      type: String,
      default:
        "Whether you have a question, a project, or simply want to explore possibilities, we'd love to hear from you.",
      trim: true,
    },
    networkLabel: {
      type: String,
      default: "OUR NETWORK",
      trim: true,
    },
    networkTitle: {
      type: String,
      default: "A connected world.",
      trim: true,
    },
    networkDescription: {
      type: String,
      default: "Find us across India.",
      trim: true,
    },
    emailLabel: {
      type: String,
      default: "WRITE TO US",
      trim: true,
    },
    email: {
      type: String,
      default: "hello@wttgroup.in",
      trim: true,
      lowercase: true,
    },
    emailDescription: {
      type: String,
      default: "We usually respond within 1–2 business days.",
      trim: true,
    },
    formEyebrow: {
      type: String,
      default: "START A CONVERSATION",
      trim: true,
    },
    formHeading: {
      type: String,
      default: "TELL US WHAT'S ON YOUR MIND.",
      trim: true,
    },
    formDescription: {
      type: String,
      default: "Share a few details and our team will get back to you.",
      trim: true,
    },
    submitButtonText: {
      type: String,
      default: "SEND ENQUIRY",
      trim: true,
    },
    successMessage: {
      type: String,
      default: "Thank you for contacting WTT Group!",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

/* -----------------------------------------
   OUTLOOK SECTION
----------------------------------------- */

const OutlookSchema = new Schema(
  {
    eyebrow: {
      type: String,
      default: "02 / OUR PRESENCE",
      trim: true,
    },
    headingLine1: {
      type: String,
      default: "SIX OFFICES.",
      trim: true,
    },
    headingLine2: {
      type: String,
      default: "ONE OUTLOOK.",
      trim: true,
    },
    description: {
      type: String,
      default: "Connected across cities, united by one vision.",
      trim: true,
    },
    tagline: {
      type: String,
      default: "LOCAL KNOWLEDGE. NATIONAL REACH.",
      trim: true,
    },
    footerText: {
      type: String,
      default: "WALK THE TALK.",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

/* -----------------------------------------
   SEO SECTION
----------------------------------------- */

const SeoSchema = new Schema(
  {
    title: {
      type: String,
      default: "Contact Us | WTT Group",
      trim: true,
    },
    description: {
      type: String,
      default: "Get in touch with WTT Group.",
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    ogImage: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false }
);

/* -----------------------------------------
   MAIN CONTACT PAGE SCHEMA
----------------------------------------- */

const ContactPageSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      default: "contact",
      trim: true,
      lowercase: true,
    },

    hero: {
      type: HeroSchema,
      default: () => ({}),
    },

    connect: {
      type: ConnectSchema,
      default: () => ({}),
    },

    outlook: {
      type: OutlookSchema,
      default: () => ({}),
    },

    seo: {
      type: SeoSchema,
      default: () => ({}),
    },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "contact_pages",
    minimize: false,
  }
);

/* -----------------------------------------
   MODEL EXPORT
----------------------------------------- */

const ContactPage: Model<Record<string, unknown>> =
  (mongoose.models.ContactPage as Model<Record<string, unknown>>) ||
  mongoose.model("ContactPage", ContactPageSchema);

export default ContactPage;
