import mongoose from "mongoose";

const customizationConfigSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      enum: ["classics", "everyday"],
      required: true,
    },

    categoryName: {
      type: String,
      required: true,
    },

    subcategoryName: {
      type: String,
      required: true,
    },

    isCustomizable: {
      type: Boolean,
      default: false,
    },

    jacketSteps: {
      type: Boolean,
      default: false,
    },

    pantsSteps: {
      type: Boolean,
      default: false,
    },

    shirtSteps: {
      type: Boolean,
      default: false,
    },

    customizationForm: {
      type: String,
      default: "None",
    },
  },
  { timestamps: true }
);

customizationConfigSchema.index(
  { section: 1, categoryName: 1, subcategoryName: 1 },
  { unique: true }
);

export default mongoose.model(
  "CustomizationConfig",
  customizationConfigSchema
);