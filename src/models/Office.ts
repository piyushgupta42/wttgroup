
import mongoose, { Schema, Model } from "mongoose";

const OfficeSchema = new Schema(
  {
    city: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      default: "India",
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null,
    },

    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null,
    },

    mapUrl: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      default: "",
    },

    displayOrder: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "offices",
  }
);

OfficeSchema.index({ city: 1 }, { unique: true });
OfficeSchema.index({ displayOrder: 1 });

const Office: Model<Record<string, unknown>> =
  mongoose.models.Office ||
  mongoose.model("Office", OfficeSchema);

export default Office;
