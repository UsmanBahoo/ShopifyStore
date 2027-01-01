const mongoose = require("mongoose");
const Company = require("../model/Company");
const Customer = require("../model/Customer");

const listCompanies = async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    const filter = { storeId: req.store._id };
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = { $regex: escaped, $options: "i" };
    }

    const companies = await Company.find(filter)
      .populate("mainContact", "name email")
      .sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCompany = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }
    const company = await Company.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    }).populate("mainContact", "name email");
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCompany = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Company name is required" });

    const externalId = String(req.body.externalId || "").trim() || null;
    if (externalId && await Company.exists({ storeId: req.store._id, externalId })) {
      return res.status(409).json({ message: "This company ID is already in use" });
    }

    let mainContact = null;
    if (req.body.mainContact) {
      if (!mongoose.isValidObjectId(req.body.mainContact)) {
        return res.status(400).json({ message: "Invalid main contact" });
      }
      const contactExists = await Customer.exists({
        _id: req.body.mainContact,
        storeId: req.store._id,
      });
      if (!contactExists) return res.status(404).json({ message: "Main contact not found" });
      mainContact = req.body.mainContact;
    }

    const company = await Company.create({
      ...req.body,
      name,
      externalId,
      mainContact,
      storeId: req.store._id,
    });
    res.status(201).json(await company.populate("mainContact", "name email"));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This company ID is already in use" });
    }
    res.status(400).json({ message: error.message });
  }
};

const updateCompany = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }
    const updates = { ...req.body };
    delete updates.storeId;
    if (updates.name !== undefined) updates.name = String(updates.name).trim();
    if (updates.externalId !== undefined) {
      updates.externalId = String(updates.externalId).trim() || null;
    }
    if (updates.externalId) {
      const duplicate = await Company.exists({
        _id: { $ne: req.params.id },
        storeId: req.store._id,
        externalId: updates.externalId,
      });
      if (duplicate) return res.status(409).json({ message: "This company ID is already in use" });
    }
    if (updates.mainContact) {
      if (!mongoose.isValidObjectId(updates.mainContact)) {
        return res.status(400).json({ message: "Invalid main contact" });
      }
      const contactExists = await Customer.exists({
        _id: updates.mainContact,
        storeId: req.store._id,
      });
      if (!contactExists) return res.status(404).json({ message: "Main contact not found" });
    }
    const company = await Company.findOneAndUpdate(
      { _id: req.params.id, storeId: req.store._id },
      { $set: updates },
      { new: true, runValidators: true },
    ).populate("mainContact", "name email");
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This company ID is already in use" });
    }
    res.status(400).json({ message: error.message });
  }
};

const deleteCompany = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid company ID" });
    }
    const company = await Company.findOneAndDelete({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json({ message: "Company deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listCompanies, getCompany, createCompany, updateCompany, deleteCompany };
