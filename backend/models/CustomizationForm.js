const mongoose = require("mongoose");

// 1. One selectable option inside a group

const customizationOptionSchema = new mongoose.Schema(
  {
    optionOrder: {
      type: Number,
      default: 0,
    },

    optionName: {
      type: String,
      trim: true,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    priceAddon: {
      type: Number,
      default: 0,
    },

    standard: {
      type: Boolean,
      default: false,
    },

    showOnlyIf: {
      type: String,
      default: "",
    },

    pictureUrl: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Active", "Hidden"],
      default: "Active",
    },

    // Button colour properties
    colour: {
      type: String,
      default: "",
    },

    edgeColour: {
      type: String,
      default: "",
    },

    finish: {
      type: String,
      default: "",
    },

    // Lining properties
    patternColour: {
      type: String,
      default: "",
    },

    motif: {
      type: String,
      default: "",
    },
  },
  { _id: true }
);



// 2. A group of customization options
const customizationGroupSchema = new mongoose.Schema(
  {
    groupOrder: {
      type: Number,
      required: true,
    },

    groupKey: {
      type: String,
      required: true,
    },

    groupName: {
      type: String,
      required: true,
    },

    help: {
      type: String,
      default: "",
    },

    // One option / Add-on (yes/no)
    type: {
      type: String,
      default: "One option",
    },

    required: {
      type: Boolean,
      default: false,
    },

    // Reference to another Google Sheets tab
    optionsFrom: {
      type: String,
      default: "",
    },

    // Display option images on buttons?
    imageOnButton: {
      type: Boolean,
      default: false,
    },

    options: [customizationOptionSchema],
  },
  { _id: false }
);


// 3. A step/tab in the customization form
const customizationStepSchema = new mongoose.Schema(
  {
    stepOrder: {
      type: Number,
      required: true,
    },

    step: {
      type: String,
      required: true,
    },

    stepIntro: {
      type: String,
      default: "",
    },

    stepImage: {
      type: String,
      default: "",
    },

    groups: [customizationGroupSchema],
  },
  { _id: false }
);


// 4. Main customization form
const customizationFormSchema = new mongoose.Schema(
  {
    formType: {
      type: String,
      enum: ["jacket", "pants", "dressShirt"],
      required: true,
      unique: true,
    },

    formName: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    steps: [customizationStepSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "CustomizationForm",
  customizationFormSchema
);