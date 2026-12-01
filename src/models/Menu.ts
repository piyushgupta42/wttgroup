
import mongoose, { Schema, Model } from "mongoose";

export interface IMenu {
  number: string;
  label: string;
  href: string;
  order: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const MenuSchema = new Schema<IMenu>(
  {
    number: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    href: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Menu: Model<IMenu> =
  mongoose.models.Menu ||
  mongoose.model<IMenu>("Menu", MenuSchema);

export default Menu;
