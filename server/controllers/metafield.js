const Metafield = require('../model/MetaField');
const Product = require('../model/Product');

const OPTION_KEYS = [
  "activeDraft",
  "translations",
  "webPages",
  "storefront",
  "customer",
  "storefrontApi",
  "customerAccountApi",
];

function normalizeDefinitionFields(fields) {
  if (!Array.isArray(fields) || fields.length === 0 || fields.length > 100) {
    return { error: "At least one field is required (maximum 100)" };
  }

  const normalized = fields.map((field) => ({
    key: String(field.key || "").trim(),
    label: String(field.label || "").trim(),
    type: String(field.type || "").trim(),
    isList: Boolean(field.isList),
    description: String(field.description || "").trim(),
    required: Boolean(field.required),
  }));
  const keys = normalized.map((field) => field.key);
  if (
    normalized.some((field) => !field.key || !field.label || !field.type) ||
    new Set(keys).size !== keys.length
  ) {
    return { error: "Each field needs a label, type, and unique key" };
  }
  return { fields: normalized };
}

function normalizeOptions(options) {
  if (!options || typeof options !== "object" || Array.isArray(options)) return {};
  return Object.fromEntries(
    OPTION_KEYS
      .filter((key) => typeof options[key] === "boolean")
      .map((key) => [key, options[key]]),
  );
}

// CREATE
const createMetafield = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const type = String(req.body.type || "").trim();

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }
    if (!type) {
      return res.status(400).json({ message: "Type is required" });
    }
    const result = normalizeDefinitionFields(req.body.fields);
    if (result.error) return res.status(400).json({ message: result.error });

    const duplicate = await Metafield.findOne({
      storeId: req.store._id,
      type,
    });
    if (duplicate) {
      return res.status(409).json({
        message: "A metaobject definition with this type already exists",
      });
    }

    const metafield = await Metafield.create({
      name,
      type,
      description: String(req.body.description || "").trim(),
      fields: result.fields,
      options: normalizeOptions(req.body.options),
      displayNameField: req.body.displayNameField
        ? String(req.body.displayNameField).trim()
        : null,
      filterFields: Array.isArray(req.body.filterFields)
        ? req.body.filterFields.map((field) => String(field).trim()).filter(Boolean)
        : [],
      storeId: req.store._id,
    });

    res.status(201).json(metafield);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET ALL
const getMetafields = async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();
    const sort = req.query.sort === "desc" ? -1 : 1;
    const filter = { storeId: req.store._id };

    if (query) {
      const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escapedQuery, $options: "i" } },
        { type: { $regex: escapedQuery, $options: "i" } },
        { "fields.label": { $regex: escapedQuery, $options: "i" } },
      ];
    }

    const metafields = await Metafield.find(filter).sort({ name: sort });

    res.status(200).json(metafields);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE
const getMetafield = async (req, res) => {
  try {
    const metafield = await Metafield.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });

    if (!metafield) {
      return res.status(404).json({
        message: 'Metafield not found'
      });
    }

    res.status(200).json(metafield);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// UPDATE
const updateMetafield = async (req, res) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      updates.name = String(req.body.name).trim();
      if (!updates.name) return res.status(400).json({ message: "Name is required" });
    }
    if (req.body.description !== undefined) {
      updates.description = String(req.body.description || "").trim();
    }
    if (req.body.fields !== undefined) {
      const result = normalizeDefinitionFields(req.body.fields);
      if (result.error) return res.status(400).json({ message: result.error });
      updates.fields = result.fields;
    }
    if (req.body.options !== undefined) {
      updates.options = normalizeOptions(req.body.options);
    }
    if (req.body.displayNameField !== undefined) {
      updates.displayNameField = req.body.displayNameField
        ? String(req.body.displayNameField).trim()
        : null;
    }
    if (req.body.filterFields !== undefined) {
      if (!Array.isArray(req.body.filterFields)) {
        return res.status(400).json({ message: "Filter fields must be a list" });
      }
      updates.filterFields = req.body.filterFields
        .map((field) => String(field).trim())
        .filter(Boolean);
    }
    if (req.body.type !== undefined) {
      updates.type = String(req.body.type).trim();
      if (!updates.type) return res.status(400).json({ message: "Type is required" });
      const duplicate = await Metafield.findOne({
        _id: { $ne: req.params.id },
        storeId: req.store._id,
        type: updates.type,
      });
      if (duplicate) {
        return res.status(409).json({
          message: "A metaobject definition with this type already exists",
        });
      }
    }
    const metafield = await Metafield.findOneAndUpdate(
      { _id: req.params.id, storeId: req.store._id },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!metafield) {
      return res.status(404).json({
        message: 'Metafield not found'
      });
    }

    res.status(200).json(metafield);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE
const deleteMetafield = async (req, res) => {
  try {
    const metafield = await Metafield.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });

    if (!metafield) {
      return res.status(404).json({
        message: 'Metafield not found'
      });
    }

    // Product se is metafield ki values remove karo
    await Product.updateMany(
      { storeId: req.store._id, 'metafields.definition': metafield._id },
      {
        $pull: {
          metafields: {
            definition: metafield._id
          }
        }
      }
    );

    // Definition delete karo
    await metafield.deleteOne();

    res.status(200).json({
      message: 'Metafield deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createMetafield,
  getMetafields,
  getMetafield,
  updateMetafield,
  deleteMetafield
};