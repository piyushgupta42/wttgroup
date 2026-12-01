
import mongoose, { Schema, Model } from "mongoose";

export interface ITeamMember {
  name: string;
  role: string;
  image: string;
  linkedinUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    image: {
      type: String,
      required: true,
      trim: true,
    },

    linkedinUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "teamMembers",
  }
);

TeamMemberSchema.index({
  isActive: 1,
  displayOrder: 1,
});

const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMember>(
    "TeamMember",
    TeamMemberSchema
  );

export default TeamMember;
