
const express = require("express");
const router = express.Router();
const mongoose=require("mongoose")
const CustomizationForm = require("../models/CustomizationForm");
const sheets = require("../services/googleSheetsService");
const Product=require("../models/Product")
const CustomizationSelection=require("../models/Customizationselection")
const {protect} = require("../middleware/authMiddleware");
const CUSTOMIZATION_SHEETS = [
  "Form - Jacket",
  "Form - Pants",
  "Form - Dress Shirt",
];
const customizationFormMap = {
  "Blazer + Pant Form": ["jacket", "pants"],
  "Blazer Form": ["jacket"],
  "Pant Form": ["pants"],
  "Shirt Form": ["dressShirt"],
};
// --------------------------------------------------
// GET: Preview customization form rows
// GET /api/sync/customizations/preview?form=jacket
// --------------------------------------------------

router.get("/customizations/preview", async (req, res) => {
  try {
    const form = req.query.form || "jacket";

    const formSheets = {
      jacket: "Form - Jacket",
      pants: "Form - Pants",
      dressShirt: "Form - Dress Shirt",
    };

    const sheetName = formSheets[form];

    if (!sheetName) {
      return res.status(400).json({
        success: false,
        message: "Invalid customization form.",
        allowedForms: Object.keys(formSheets),
      });
    }

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: `'${sheetName}'!A1:T`,
    });

    const rows = response.data.values || [];

    return res.status(200).json({
      success: true,
      sheet: sheetName,
      headers: rows[0] || [],
      fieldNames: rows[1] || [],
      sampleRows: rows.slice(3, 8),
      totalRows: rows.length,
    });

  } catch (error) {
    console.error("Customization preview error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not preview customization data.",
      error: error.message,
    });
  }
});

// --------------------------------------------------
// GET: Fetch customization forms for a product
// GET /api/customizations/:productId
// --------------------------------------------------


router.get("/customizations/:productId", async (req, res) => {
  try {
    // Step 1: Get product ID from URL
    const { productId } = req.params;

    // Step 2: Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // Step 3: Find product in MongoDB
    const product = await Product.findById(productId).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Step 4: Check whether product is customizable
    if (!product.isCustomizable || !product.customizationForm) {
      return res.status(400).json({
        success: false,
        message: "This product does not have customization enabled",
      });
    }

    // Step 5: Map product customization form to form types
    const customizationFormMap = {
      "Blazer + Pant Form": ["jacket", "pants"],
      "Blazer Form": ["jacket"],
      "Pant Form": ["pants"],
      "Shirt Form": ["dressShirt"],
    };

    const formTypes =
      customizationFormMap[product.customizationForm];

    if (!formTypes) {
      return res.status(400).json({
        success: false,
        message: "Unknown customization form",
        customizationForm: product.customizationForm,
      });
    }

    // Step 6: Fetch active customization forms
    const forms = await CustomizationForm.find({
      formType: { $in: formTypes },
      status: "Active",
    })
      .sort({ formType: 1 })
      .lean();

    // Step 7: Check whether all required forms exist
    if (forms.length !== formTypes.length) {
      return res.status(404).json({
        success: false,
        message: "One or more customization forms are missing or inactive",
        requiredForms: formTypes,
        foundForms: forms.map((form) => form.formType),
      });
    }

    // Step 8: Return product and customization forms
    return res.status(200).json({
      success: true,
      message: "Customization forms fetched successfully",

      product: {
        _id: product._id,
        name: product.name,
        price: product.price,
        currency: product.currency,
        images: product.images,
        customizationForm: product.customizationForm,
      },

      forms,
    });

  } catch (error) {
    console.error("Fetch customization error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customization forms",
      error: error.message,
    });
  }
});


// --------------------------------------------------
// POST: Read customization forms
// POST /api/sync/customizations
// ---------------------------------- ----------------

const loadExternalOptions = async (sheetName) => {
  // 1. Read the supporting Google Sheet
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: `'${sheetName}'!A1:Z`,
  });

  const rows = response.data.values || [];

  // 2. Check whether the sheet has data
  if (rows.length < 3) {
    return [];
  }

  // 3. Get backend field names
  const fieldNames = rows[1].map((field) =>
    String(field ?? "").trim()
  );

  // 4. Convert spreadsheet rows into objects
  const optionRows = rows.slice(2).map((values) => {
    const row = {};

    fieldNames.forEach((field, index) => {
      if (field) {
        row[field] = values[index] ?? "";
      }
    });

    return row;
  });

  // 5. Convert rows into customization options
  const options = optionRows
    .filter((row) => row.label?.trim())
    .map((row) => ({
      optionOrder: Number(row.order) || 0,
      optionName: row.label.trim(),
      description: row.description || "",
      priceAddon:
        Number(String(row.price || "0").replace(/[$,]/g, "")) || 0,
      pictureUrl: row.image || "",
      status: row.status === "Active" ? "Active" : "Hidden",

      colour: row.colour || "",
      edgeColour: row.edgeColour || "",
      finish: row.finish || "",
      patternColour: row.patternColour || "",
      motif: row.motif || "",
    }));

  return options;
};






router.post("/customizations", async (req, res) => {
  const report = [];

  try {
    for (const sheetName of CUSTOMIZATION_SHEETS) {
      try {
        // 1. Read Google Sheet
        const response = await sheets.spreadsheets.values.get({
          spreadsheetId: process.env.GOOGLE_SHEET_ID,
          range: `'${sheetName}'!A1:T`,
        });

        const rows = response.data.values || [];


        if (rows.length < 3) {
          report.push({
            sheet: sheetName,
            success: false,
            message: "Sheet does not contain enough rows.",
          });

          continue;
        }

        // 2. Get backend field names
        const fieldNames = rows[1].map((field) =>
          String(field ?? "").trim()
        );

        // 3. Convert spreadsheet rows into objects
        const customizationRows = rows.slice(2).map((values) => {
          const row = {};

          fieldNames.forEach((field, index) => {
            if (field) {
              row[field] = values[index] ?? "";
            }
          });

          return row;

        });

        // 4. Build nested customization form
        const buildCustomizationForm = (customizationRows, formType) => {
          const steps = [];

          customizationRows.forEach((row) => {

            // STEP: Find existing step
            let step = steps.find(
              (item) => item.stepOrder === Number(row.stepOrder)
            );

            // Create step if it doesn't exist
            if (!step) {
              step = {
                stepOrder: Number(row.stepOrder),
                step: row.step,
                stepIntro: row.stepIntro || "",
                stepImage: row.stepImage || "",
                groups: []
              };

              steps.push(step);
            }

            // GROUP: Find existing group inside step
            let group = step.groups.find(
              (item) => item.groupKey === row.groupKey
            );

            // Create group if it doesn't exist
            if (!group) {
              group = {
                groupOrder: Number(row.groupOrder),
                groupKey: row.groupKey,
                groupName: row.groupName,
                help: row.help || "",
                type: row.type || "One option",
                required: row.required === "Yes",
                optionsFrom: row.optionsFrom || "",
                imageOnButton: row.imageOnButton === "Yes",
                options: []
              };

              step.groups.push(group);
            }

         if (!group.optionsFrom && row.label?.trim()) {
  let option = group.options.find(
    (item) => item.optionName === row.label.trim()
  );
  if (!option) {
    option = {
      optionOrder: Number(row.optionOrder),
      optionName: row.label.trim(),
      description: row.description || "",
      priceAddon: Number(row.price) || 0,
      standard: row.isDefault === "Yes",
      showOnlyIf: row.showIf || "",
      pictureUrl: row.image || "",
      status: row.status === "Active" ? "Active" : "Hidden"
    };

    group.options.push(option);
  }
}

          });

          return {
            formType,
            steps
          };
        };

        // 5. Identify form type
        const formType = sheetName === "Form - Jacket"
          ? "jacket"
          : sheetName === "Form - Pants"
          ? "pants"
          : "dressShirt";

        // 6. Build form data
        const formData = buildCustomizationForm(
          customizationRows,
          formType
        );


for (const step of formData.steps) {
  for (const group of step.groups) {

    if (group.optionsFrom) {
      group.options = await loadExternalOptions(
        group.optionsFrom
      );
    }

  }
}

// Save or update customization form
const savedForm = await CustomizationForm.findOneAndUpdate(
  { formType: formData.formType },
  {
    $set: {
      formType: formData.formType,
      steps: formData.steps,
    },
  },
  {
    new: true,
    upsert: true,
    runValidators: true,
  }
);


        // 7. Add result to report
   report.push({
  sheet: sheetName,
  success: true,
  message: "Customization form synced successfully.",
  formId: savedForm._id,
  totalRows: customizationRows.length,
  formData,
});

      } catch (error) {
        report.push({
          sheet: sheetName,
          success: false,
          message: error.message,
        });
      }
    }

    return res.status(200).json({
      success: report.every((item) => item.success),
      message: "Customization sheets read completed.",
      sheets: report,
    });

  } catch (error) {
    console.error("Customization sync error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Customization sync failed.",
      error: error.message,
    });
  }
});

// SAVE CUSTOMER CUSTOMIZATION
router.post("/selections", protect, async (req, res) => {
  try {
    const { productId, selections, customizationName } = req.body;

    // 1. Get logged-in customer ID
    const userId = req.user._id;

    // 2. Check required data
    if (!productId || !selections || Object.keys(selections).length === 0) {
      return res.status(400).json({
        message: "Product and customization selections are required",
      });
    }

    // 3. Find product
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (!product.isCustomizable) {
      return res.status(400).json({
        message: "This product cannot be customized",
      });
    }

    // 4. Save customization
    const savedSelection = await CustomizationSelection.create({
      userId,
      productId,
      selections,
      customizationName: customizationName || product.name,
    });

    // 5. Return saved customizationx
    res.status(201).json({
      message: "Customization saved successfully",
      savedSelection,
    });

  } catch (error) {
    console.error("Save customization error:", error);

    res.status(500).json({
      message: "Failed to save customization",
    });
  }
});


module.exports = router;
 
