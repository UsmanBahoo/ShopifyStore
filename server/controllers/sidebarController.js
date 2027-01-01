const SidebarResource = require("../model/SidebarResource");
const { SIDEBAR_SECTION_SET } = require("../constants/sidebarSections");
const { SIDEBAR_SECTIONS } = require("../constants/sidebarSections");

function normalizeSection(value) {
  return String(value || "").trim().toLowerCase();
}

function validateSection(value) {
  return SIDEBAR_SECTION_SET.has(normalizeSection(value));
}

const listSidebarSections = async (req, res) =>
  res.status(200).json({ sections: SIDEBAR_SECTIONS });

const listSidebarResources = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }

  const search = String(req.query.search || "").trim();
  const filter = { storeId: req.store._id, section };
  if (search) {
    const escapedSearch = search.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { "data.title": { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(500, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
  const [total, resources] = await Promise.all([
    SidebarResource.countDocuments(filter),
    SidebarResource.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  return res.status(200).json({
    count: total,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    resources,
  });
};

const getSidebarResource = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }

  const resource = await SidebarResource.findOne({
    _id: req.params.id,
    storeId: req.store._id,
    section,
  });
  if (!resource) return res.status(404).json({ message: "Sidebar resource not found" });
  return res.status(200).json({ resource });
};

const upsertSidebarState = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }

  const data = req.body?.data && typeof req.body.data === "object"
    ? req.body.data
    : req.body;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({ message: "Sidebar state must be an object" });
  }

  const resource = await SidebarResource.findOneAndUpdate(
    { storeId: req.store._id, section, name: "__state__" },
    {
      $set: {
        storeId: req.store._id,
        section,
        name: "__state__",
        data,
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  return res.status(200).json({ resource });
};

const getSidebarState = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }

  const resource = await SidebarResource.findOne({
    storeId: req.store._id,
    section,
    name: "__state__",
  });
  return res.status(200).json({ state: resource?.data || {} });
};

const createSidebarResource = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ message: "Sidebar resource must be an object" });
  }

  const resource = await SidebarResource.create({
    storeId: req.store._id,
    section,
    name: String(req.body.name || req.body.title || "").trim(),
    data: req.body.data ?? req.body,
  });
  return res.status(201).json({ resource });
};

const updateSidebarResource = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ message: "Sidebar resource must be an object" });
  }

  const resource = await SidebarResource.findOneAndUpdate(
    { _id: req.params.id, storeId: req.store._id, section },
    {
      $set: {
        name: String(req.body.name || req.body.title || "").trim(),
        data: req.body.data ?? req.body,
      },
    },
    { new: true, runValidators: true },
  );
  if (!resource) return res.status(404).json({ message: "Sidebar resource not found" });
  return res.status(200).json({ resource });
};

const deleteSidebarResource = async (req, res) => {
  const section = normalizeSection(req.params.section);
  if (!validateSection(section)) {
    return res.status(400).json({ message: "Invalid sidebar section" });
  }
  const resource = await SidebarResource.findOneAndDelete({
    _id: req.params.id,
    storeId: req.store._id,
    section,
  });
  if (!resource) return res.status(404).json({ message: "Sidebar resource not found" });
  return res.status(200).json({ message: "Sidebar resource deleted" });
};

module.exports = {
  listSidebarSections,
  listSidebarResources,
  getSidebarResource,
  upsertSidebarState,
  getSidebarState,
  createSidebarResource,
  updateSidebarResource,
  deleteSidebarResource,
};
