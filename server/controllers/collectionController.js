const mongoose = require("mongoose");
const Collection = require("../model/Collection");
const Product = require("../model/Product");

const COLLECTION_STATUSES = new Set(["Active", "Draft"]);
const COLLECTION_SORT_FIELDS = {
  updatedAt: "updatedAt",
  title: "title",
  products: "productsCount",
};

async function productsBelongToStore(productIds, storeId) {
  if (!Array.isArray(productIds) || productIds.length === 0) return true;
  const ids = [...new Set(productIds.map(String))];
  if (ids.some((id) => !mongoose.isValidObjectId(id))) return false;
  return (await Product.countDocuments({ _id: { $in: ids }, storeId })) === ids.length;
}

// @desc    Get all collections
// @route   GET /api/collections
// @access  Public
const getCollections = async (req, res) => {
  try {
    const listingRequested = ["search", "status", "page", "limit", "sortBy"].some(
      (key) => req.query[key] !== undefined,
    );
    const {
      search,
      status,
      page = "1",
      limit = "20",
      sortBy = listingRequested ? "updatedAt" : "createdAt",
    } = req.query;
    const pageNumber = Number(page);
    const pageSize = Number(limit);

    if (listingRequested && (!Number.isInteger(pageNumber) || pageNumber < 1)) {
      return res.status(400).json({ message: "Page must be a positive integer" });
    }
    if (listingRequested && (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 500)) {
      return res.status(400).json({ message: "Limit must be between 1 and 500" });
    }
    if (status && !COLLECTION_STATUSES.has(status)) {
      return res.status(400).json({ message: "Invalid collection status" });
    }
    if (listingRequested && !COLLECTION_SORT_FIELDS[sortBy]) {
      return res.status(400).json({ message: "Invalid collection sort field" });
    }
    if (search && String(search).length > 100) {
      return res.status(400).json({ message: "Search query must be 100 characters or fewer" });
    }

    const filter = { storeId: req.store._id };
    if (status) filter.status = status;
    if (search) {
      const escapedSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = { $regex: escapedSearch, $options: "i" };
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { conditionType: searchRegex },
        { status: searchRegex },
      ];
    }

    const populateProducts = {
      path: "products",
      select: "title price media",
      match: { storeId: req.store._id },
    };

    if (!listingRequested) {
      const collections = await Collection.find(filter)
        .populate(populateProducts)
        .sort({ createdAt: -1 });
      return res.status(200).json(collections);
    }

    const total = await Collection.countDocuments(filter);
    let collections;
    if (sortBy === "products") {
      const rows = await Collection.aggregate([
        { $match: filter },
        { $addFields: { productsCount: { $size: { $ifNull: ["$products", []] } } } },
        { $sort: { productsCount: -1, _id: -1 } },
        { $skip: (pageNumber - 1) * pageSize },
        { $limit: pageSize },
      ]);
      collections = await Collection.populate(rows, populateProducts);
    } else {
      const sortField = COLLECTION_SORT_FIELDS[sortBy];
      const sortDirection = sortBy === "title" ? 1 : -1;
      collections = await Collection.find(filter)
        .populate(populateProducts)
        .sort({ [sortField]: sortDirection, _id: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize);
    }

    res.status(200).json({
      collections,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single collection by id
// @route   GET /api/collections/:id
// @access  Public
const getCollectionById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid collection id" });
    }
    const collection = await Collection.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    }).populate({
      path: "products",
      select: "title price media status",
      match: { storeId: req.store._id },
    });
    if (!collection) {
      return res.status(404).json({ message: "Collection not found" });
    }
    res.status(200).json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new collection
// @route   POST /api/collections
// @access  Private (admin)
const createCollection = async (req, res) => {
  try {
    if (!req.body.title) {
      return res.status(400).json({ message: "Collection title is required" });
    }
    if (!(await productsBelongToStore(req.body.products, req.store._id))) {
      return res.status(400).json({ message: "Products must belong to this store" });
    }
    const collection = await Collection.create({
      ...req.body,
      storeId: req.store._id,
    });
    res.status(201).json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a collection
// @route   PUT /api/collections/:id
// @access  Private (admin)
const updateCollection = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.storeId;
    if (!(await productsBelongToStore(updates.products, req.store._id))) {
      return res.status(400).json({ message: "Products must belong to this store" });
    }
    const collection = await Collection.findOneAndUpdate(
      { _id: req.params.id, storeId: req.store._id },
      updates,
      {
      new: true,
      runValidators: true,
      },
    );
    if (!collection) {
      return res.status(404).json({ message: "Collection not found" });
    }
    res.status(200).json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a collection
// @route   DELETE /api/collections/:id
// @access  Private (admin)
const deleteCollection = async (req, res) => {
  try {
    const collection = await Collection.findOneAndDelete({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!collection) {
      return res.status(404).json({ message: "Collection not found" });
    }
    res.status(200).json({ message: "Collection deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCollections,
  getCollectionById,
  createCollection,
  updateCollection,
  deleteCollection,
};
