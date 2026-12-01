
import mongoose, { Schema, Model, Document } from "mongoose";

export interface IContactEnquiry extends Document {
  name: string;
  mobile: string;
  email?: string;
  message: string;
  status: "new" | "in-progress" | "contacted" | "closed";
  notes?: string;
  source?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ContactEnquirySchema = new Schema<IContactEnquiry>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    status: {
      type: String,
      enum: ["new", "in-progress", "contacted", "closed"],
      default: "new",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 5000,
    },

    source: {
      type: String,
      default: "website-contact-page",
    },

    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "contact_enquiries",
  }
);

ContactEnquirySchema.index({ createdAt: -1 });
ContactEnquirySchema.index({ status: 1, isArchived: 1 });
ContactEnquirySchema.index({ mobile: 1 });
ContactEnquirySchema.index({ name: 1 });

const ContactEnquiry: Model<IContactEnquiry> =
  (mongoose.models.ContactEnquiry as Model<IContactEnquiry>) ||
  mongoose.model<IContactEnquiry>(
    "ContactEnquiry",
    ContactEnquirySchema
  );

export default ContactEnquiry;
