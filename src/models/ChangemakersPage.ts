import mongoose, { Schema, type Model } from "mongoose";

export type ChangemakersHeroData = {
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  headingLine3: string;
  description: string;
  buttonText: string;
  buttonTarget: string;
  watermark: string;
  cardEyebrow: string;
  cardStatement1: string;
  cardStatement2: string;
  cardStatement3: string;
  cardHeading1: string;
  cardHeading2: string;
  cardHeading3: string;
  cardFooter: string;
  floatingLabel: string;
  floatingValue: string;
  isActive: boolean;
  teamMembersTitle?: string;
  teamMembersDescription?: string;
};

const ChangemakersPageSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      default: "changemakers",
      index: true,
    },
    hero: {
      eyebrow: { type: String, default: "WTT / CHANGEMAKERS" },
      headingLine1: { type: String, default: "THE PEOPLE" },
      headingLine2: { type: String, default: "WHO" },
      headingLine3: { type: String, default: "WALK THE TALK." },
      description: {
        type: String,
        default:
          "The thinkers, doers, problem-solvers and go-getters. Turning ideas into real-world experiences.",
      },
      buttonText: {
        type: String,
        default: "MEET THE CHANGEMAKERS",
      },
      buttonTarget: { type: String, default: "#team" },
      watermark: { type: String, default: "WTT" },
      cardEyebrow: { type: String, default: "WTT / STRENGTH" },
      cardStatement1: { type: String, default: "One Team" },
      cardStatement2: { type: String, default: "One Vision" },
      cardStatement3: { type: String, default: "One Promise." },
      cardHeading1: { type: String, default: "Changemakers" },
      cardHeading2: { type: String, default: "Creating" },
      cardHeading3: { type: String, default: "Impact." },
      cardFooter: {
        type: String,
        default: "PEOPLE / IDEAS / CULTURE",
      },
      floatingLabel: { type: String, default: "Our Force" },
      floatingValue: { type: String, default: "ONE" },
      isActive: { type: Boolean, default: true },
      teamMembersTitle1: { type: String, default: "CHANGE" },
      teamMembersTitle2: { type: String, default: "MAKERS" },
      teamMembersDescription: {
        type: String,
        default:
          "From strategy and creativity to client partnerships and on-ground execution, it takes committed people working together to bring every campaign to life. Meet the team that puts the WTT promise into action, every single day.",
      },
    },
  },
  {
    timestamps: true,
    collection: "changemakersPages",
  }
);

const ChangemakersPage: Model<Record<string, unknown>> =
  mongoose.models.ChangemakersPage ||
  mongoose.model("ChangemakersPage", ChangemakersPageSchema);

export default ChangemakersPage;
