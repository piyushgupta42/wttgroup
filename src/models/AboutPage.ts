
import mongoose, { Schema, Model } from "mongoose";

export interface IAboutHero {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  scrollTarget: string;
  footerText: string;
  isActive: boolean;
}

export interface IAboutPrinciple {
  number: string;
  title: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
}

export interface IAboutLeader {
  name: string;
  image: string;
  linkedinUrl: string;
  displayOrder: number;
  isActive: boolean;
}

export interface IAboutPage {
  hero: IAboutHero;
  whyWtt: {
    headingLine1: string;
    headingLine2: string;
    headingLine3: string;
    beliefLabel: string;
    description: string;
    signature: string;
    bottomLeft: string;
    bottomRight: string;
    isActive: boolean;
  };
  principles: IAboutPrinciple[];
  leadership: {
    headingLine1: string;
    headingLine2: string;
    description: string;
    closingStatement: string;
    isActive: boolean;
    leaders: IAboutLeader[];
  };
  slug: string;
}

const AboutHeroSchema = new Schema(
  {
    eyebrow: { type: String, default: "WTT / ABOUT US" },
    headingLine1: { type: String, default: "TALK IS EASY" },
    headingLine2: { type: String, default: "THE WALK IS" },
    headingLine3: { type: String, default: "WHAT COUNTS" },
    scrollTarget: { type: String, default: "why-wtt" },
    footerText: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const WhyWttSchema = new Schema(
  {
    headingLine1: { type: String, default: "OUR THINKING" },
    headingLine2: { type: String, default: "DEFINES US." },
    headingLine3: { type: String, default: "OUR ACTIONS PROVE US." },
    beliefLabel: { type: String, default: "Our Belief" },
    description: {
      type: String,
      default:
        "At Walk The Talk, we believe that great advertising is built on more than visibility. It takes an understanding of people, the courage to challenge convention, the creativity to see possibilities where others see limitations, and the discipline to deliver on every promise. We bring these principles to every brief, every media opportunity and every client relationship. Because for us, trust isn't built through what we say. It's built through what we do.",
    },
    signature: { type: String, default: "Walk The Talk" },
    bottomLeft: {
      type: String,
      default: "Creativity. Technology. Excellence. Trust.",
    },
    bottomRight: {
      type: String,
      default: "Where actions speak louder",
    },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const PrincipleSchema = new Schema<IAboutPrinciple>(
  {
    number: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const LeaderSchema = new Schema<IAboutLeader>(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    linkedinUrl: { type: String, default: "", trim: true },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const LeadershipSchema = new Schema(
  {
    headingLine1: {
      type: String,
      default: "The Minds",
    },
    headingLine2: {
      type: String,
      default: "Behind The Promise.",
    },
    description: {
      type: String,
      default:
        "Behind every ambitious idea, enduring relationship and a successful enterprise is a collaboration of minds that believes in making things happen. Meet the drivers that guide and mentor WTT's vision, values and journey.",
    },
    closingStatement: {
      type: String,
      default:
        "Leadership is not about setting the direction alone. It's about building a team that moves forward together.",
    },
    isActive: { type: Boolean, default: true },
    leaders: {
      type: [LeaderSchema],
      default: [],
    },
  },
  { _id: false }
);

const AboutPageSchema = new Schema<IAboutPage>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      default: "about",
    },
    hero: {
      type: AboutHeroSchema,
      default: () => ({}),
    },
    whyWtt: {
      type: WhyWttSchema,
      default: () => ({}),
    },
    principles: {
      type: [PrincipleSchema],
      default: [],
    },
    leadership: {
      type: LeadershipSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    collection: "aboutPages",
  }
);

const AboutPage: Model<IAboutPage> =
  mongoose.models.AboutPage ||
  mongoose.model<IAboutPage>("AboutPage", AboutPageSchema);

export default AboutPage;
