
import mongoose, { Schema, type Model } from "mongoose";

export interface IContactOffice {
  city: string;
  country: string;
  address: string;
  latitude: number;
  longitude: number;
  mapLabel: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ContactOfficeSchema = new Schema<IContactOffice>(
  {
    city: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      default: "India",
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    mapLabel: {
      type: String,
      default: "",
      trim: true,
    },

    order: {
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
    collection: "contactoffices",
  }
);

ContactOfficeSchema.index({ city: 1 }, { unique: true });
ContactOfficeSchema.index({ order: 1 });

const ContactOffice: Model<IContactOffice> =
  (mongoose.models.ContactOffice as Model<IContactOffice>) ||
  mongoose.model<IContactOffice>(
    "ContactOffice",
    ContactOfficeSchema
  );

export default ContactOffice;
