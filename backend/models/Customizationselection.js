const mongoose = require("mongoose");

const customizationSelectionSchema = new mongoose.Schema(
  {
    // Logged-in customer
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Product being customized
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Customer's selected customization options
    selections: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      required: true,
    },

    // Total additional customization cost
    customizationPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Optional customer-friendly name
    customizationName: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true }
);

customizationSelectionSchema.index({
  userId: 1,
  createdAt: -1,
});
module.exports = mongoose.model(
  "CustomizationSelection",
  customizationSelectionSchema
);