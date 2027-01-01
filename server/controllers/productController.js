const mongoose = require("mongoose");
const Product = require("../model/Product");
const Collection = require("../model/Collection");
const MetaField = require("../model/MetaField");

const isValidId = (id) => mongoose.isValidObjectId(id);
const PRODUCT_STATUSES = new Set(["Active", "Draft", "Archived"]);
const PRODUCT_SORT_FIELDS = {
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  name: "title",
  inventory: "quantity",
};

// Validation error (400) aur baaki errors (500) alag handle karne ke liye
const sendError = (res, error) => {
  console.error("Product request failed:", error);
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "A product with this value already exists" });
  }
  res.status(500).json({ message: error.message });
};

// Ek hi product ke andar SKU duplicate na ho
const hasDuplicateSku = (variants) => {
  const skus = variants.map((v) => (v.sku || "").trim()).filter(Boolean);
  return new Set(skus).size !== skus.length;
};

async function validateCollections(collectionIds, storeId) {
  if (!Array.isArray(collectionIds) || collectionIds.length === 0) return true;
  const ids = [...new Set(collectionIds.map(String))];
  if (ids.some((id) => !isValidId(id))) return false;
  return (await Collection.countDocuments({ _id: { $in: ids }, storeId })) === ids.length;
}

// ---------- Products ----------

// @route GET /api/products
const getProducts = async (req, res) => {
  try {
    const {
      search,
      status,
      category,
      page = "1",
      limit = "20",
      sortBy = "createdAt",
      sortOrder,
      hideArchived,
    } = req.query;
    const pageNumber = Number(page);
    const pageSize = Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      return res.status(400).json({ message: "Page must be a positive integer" });
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500) {
      return res.status(400).json({ message: "Limit must be between 1 and 500" });
    }
    if (status && !PRODUCT_STATUSES.has(status)) {
      return res.status(400).json({ message: "Invalid product status" });
    }
    if (!PRODUCT_SORT_FIELDS[sortBy]) {
      return res.status(400).json({ message: "Invalid product sort field" });
    }
    if (sortOrder !== undefined && sortOrder !== "asc" && sortOrder !== "desc") {
      return res.status(400).json({ message: "sortOrder must be asc or desc" });
    }
    if (hideArchived !== undefined && hideArchived !== "true" && hideArchived !== "false") {
      return res.status(400).json({ message: "hideArchived must be true or false" });
    }
    if (search && String(search).length > 100) {
      return res.status(400).json({ message: "Search query must be 100 characters or fewer" });
    }

    const filter = { storeId: req.store._id };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (hideArchived === "true") {
      filter.$and = [{ status: { $ne: "Archived" } }];
    }
    if (search) {
      const escapedSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = { $regex: escapedSearch, $options: "i" };
      filter.$or = [
        { title: searchRegex },
        { category: searchRegex },
        { vendor: searchRegex },
        { type: searchRegex },
        { status: searchRegex },
        { sku: searchRegex },
      ];
    }

    const sortField = PRODUCT_SORT_FIELDS[sortBy];
    const sortDirection = sortOrder
      ? sortOrder === "asc" ? 1 : -1
      : sortBy === "name" || sortBy === "inventory" ? 1 : -1;

    const products = await Product.find(filter)
      .sort({ [sortField]: sortDirection, _id: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      products,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    sendError(res, error);
  }
};

// @route GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await Product.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    }).populate({
      path: "collections",
      select: "title",
      match: { storeId: req.store._id },
    });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const definitions = await MetaField.find({ storeId: req.store._id });
    const visibleDefinitions = definitions.filter((definition) => {
      if (req.user) return true;
      const options = definition.options || {};
      return options.storefront === true || options.storefrontApi === true;
    });
    const metafieldDefinitions = visibleDefinitions
      .map((definition) => ({
        _id: definition._id,
        name: definition.name,
        fields: definition.fields,
      }));
    const productData = product.toObject({ virtuals: true });
    if (!req.user) {
      const visibleKeys = new Set(
        visibleDefinitions.flatMap((definition) =>
          (definition.fields || []).map((field) => field.key),
        ),
      );
      productData.metafields = Object.fromEntries(
        Object.entries(productData.metafields || {}).filter(([key]) =>
          visibleKeys.has(key),
        ),
      );
    }

    res.status(200).json({
      ...productData,
      metafieldDefinitions,
    });
  } catch (error) {
    sendError(res, error);
  }
};

// @route POST /api/products   (variants body mein bhej sakte hain)
const createProduct = async (req, res) => {
  try {
    if (!req.body.title) {
      return res.status(400).json({ message: "Product title is required" });
    }
    if (Array.isArray(req.body.variants) && hasDuplicateSku(req.body.variants)) {
      return res.status(400).json({ message: "Duplicate SKU in variants" });
    }
    if (!(await validateCollections(req.body.collections, req.store._id))) {
      return res.status(400).json({ message: "Collections must belong to this store" });
    }
    const productData = {
      ...req.body,
      storeId: req.store._id,
      imageUrl: req.body.imageUrl || req.body.image || req.body.media?.[0]?.url || "",
    };
    const product = await Product.create(productData);
    res.status(201).json(product);
  } catch (error) {
    sendError(res, error);
  }
};

// @route PUT /api/products/:id
// findById + save use kiya taake pre("save") hook chale (quantity/price update ho)
const updateProduct = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await Product.findOne({ _id: req.params.id, storeId: req.store._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (Array.isArray(req.body.variants) && hasDuplicateSku(req.body.variants)) {
      return res.status(400).json({ message: "Duplicate SKU in variants" });
    }
    if (!(await validateCollections(req.body.collections, req.store._id))) {
      return res.status(400).json({ message: "Collections must belong to this store" });
    }

    const changes = { ...req.body };
    delete changes.storeId;
    product.set(changes);
    await product.save();
    res.status(200).json(product);
  } catch (error) {
    sendError(res, error);
  }
};

// @route DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    sendError(res, error);
  }
};

// ---------- Variants ----------

// @route POST /api/products/:id/variants
const addVariant = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await Product.findOne({ _id: req.params.id, storeId: req.store._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    product.variants.push(req.body);
    if (hasDuplicateSku(product.variants)) {
      return res.status(400).json({ message: "Duplicate SKU in variants" });
    }

    await product.save();
    res.status(201).json(product);
  } catch (error) {
    sendError(res, error);
  }
};

// @route PUT /api/products/:id/variants/:variantId
const updateVariant = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await Product.findOne({ _id: req.params.id, storeId: req.store._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const variant = product.variants.id(req.params.variantId);
    if (!variant) return res.status(404).json({ message: "Variant not found" });

    const { _id, ...changes } = req.body;
    variant.set(changes);

    if (hasDuplicateSku(product.variants)) {
      return res.status(400).json({ message: "Duplicate SKU in variants" });
    }

    await product.save();
    res.status(200).json(product);
  } catch (error) {
    sendError(res, error);
  }
};

// @route DELETE /api/products/:id/variants/:variantId
const deleteVariant = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const product = await Product.findOne({ _id: req.params.id, storeId: req.store._id });
    if (!product) return res.status(404).json({ message: "Product not found" });

    const variant = product.variants.id(req.params.variantId);
    if (!variant) return res.status(404).json({ message: "Variant not found" });

    variant.deleteOne();
    await product.save();
    res.status(200).json(product);
  } catch (error) {
    sendError(res, error);
  }
};

// ---------- CSV import ----------

const parseCsvRows = (text) => {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  const input = String(text || "").replace(/^\uFEFF/, "");

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"' ) {
      if (quoted && input[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
};

const normalizeHeader = (header) =>
  String(header || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const firstValue = (record, aliases) => {
  for (const alias of aliases) {
    const key = normalizeHeader(alias);
    if (record[key] !== undefined && record[key] !== "") return record[key];
  }
  return "";
};

const parseCsvNumber = (value, fallback = 0) => {
  const cleaned = String(value ?? "").replace(/[$,\s]/g, "");
  if (cleaned === "") return fallback;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
};

const importProducts = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "CSV file is required" });
    const allowed = [".csv", ".txt"];
    const ext = require("path").extname(req.file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return res.status(400).json({ message: "Only CSV or TXT files can be imported" });
    }

    const rows = parseCsvRows(req.file.buffer.toString("utf8"));
    if (rows.length < 2) {
      return res.status(400).json({ message: "CSV must include a header row and at least one product" });
    }

    const headers = rows[0].map(normalizeHeader);
    if (!headers.some((header) => ["title", "name", "producttitle", "handle"].includes(header))) {
      return res.status(400).json({ message: "CSV must contain a title, name, or product title column" });
    }

    const products = [];
    const errors = [];
    for (let index = 1; index < rows.length; index++) {
      const record = {};
      headers.forEach((header, columnIndex) => {
        record[header] = (rows[index][columnIndex] || "").trim();
      });

      const title = firstValue(record, ["Title", "Name", "Product Title", "Handle"]);
      if (!title) {
        errors.push({ row: index + 1, message: "Product title is required" });
        continue;
      }

      const price = parseCsvNumber(firstValue(record, ["Price", "Variant Price"]));
      const quantity = parseCsvNumber(firstValue(record, ["Inventory", "Quantity", "Variant Inventory Qty"]), 0);
      if (price === null) {
        errors.push({ row: index + 1, message: "Invalid price" });
        continue;
      }
      if (quantity === null || quantity < 0) {
        errors.push({ row: index + 1, message: "Invalid inventory quantity" });
        continue;
      }

      const rawStatus = firstValue(record, ["Status", "Published"]);
      let status = "Active";
      if (rawStatus) {
        const normalized = rawStatus.toLowerCase();
        if (["draft", "false", "0", "unpublished"].includes(normalized)) status = "Draft";
        else if (["archived", "archive"].includes(normalized)) status = "Archived";
        else status = "Active";
      }

      const tagsValue = firstValue(record, ["Tags"]);
      const sku = firstValue(record, ["SKU", "Variant SKU"]);
      const barcode = firstValue(record, ["Barcode", "Variant Barcode"]);
      const imageUrl = firstValue(record, ["Image URL", "Image Src", "Image"]);

      products.push({
        storeId: req.store._id,
        title,
        description: firstValue(record, ["Description", "Body (HTML)"]),
        category: firstValue(record, ["Category", "Product Category"]) || "Uncategorized",
        type: firstValue(record, ["Type", "Product Type"]),
        vendor: firstValue(record, ["Vendor"]) || "My Store",
        status,
        price,
        quantity,
        sku,
        barcode,
        barcodes: barcode ? [barcode] : [],
        tags: tagsValue ? tagsValue.split(/[;,]/).map((tag) => tag.trim()).filter(Boolean) : [],
        imageUrl,
        media: imageUrl ? [{ url: imageUrl, name: title }] : [],
      });
    }

    if (!products.length) {
      return res.status(400).json({ message: "No valid products found", errors });
    }

    const created = await Product.insertMany(products, { ordered: true });
    res.status(201).json({
      message: `${created.length} product(s) imported successfully`,
      imported: created.length,
      skipped: errors.length,
      errors,
      products: created,
    });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addVariant,
  updateVariant,
  deleteVariant,
  importProducts,
};