const mongoose = require("mongoose");
const Rollout = require("../model/Rollout");

const CHANGE_TYPES = new Set(["Theme", "Discounts", "Catalogs", "Checkout"]);
const ALLOCATIONS = new Set([
  "All eligible visitors",
  "50% of eligible visitors",
  "10% of eligible visitors",
]);
const STATUSES = new Set(["Draft", "Scheduled", "Launched", "Completed", "Cancelled"]);

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function getRollouts(req, res) {
  try {
    const status = String(req.query.status || "").trim();
    const filter = { storeId: req.store._id };
    if (STATUSES.has(status)) filter.status = status;
    const rollouts = await Rollout.find(filter).sort({ createdAt: -1 });
    res.json({ count: rollouts.length, rollouts });
  } catch (error) {
    res.status(500).json({ message: "Could not load rollouts" });
  }
}

async function getRollout(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid rollout ID" });
  }
  const rollout = await Rollout.findOne({
    _id: req.params.id,
    storeId: req.store._id,
  });
  if (!rollout) return res.status(404).json({ message: "Rollout not found" });
  res.json({ rollout });
}

async function createRollout(req, res) {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name || name.length > 200) {
    return res.status(400).json({ message: "Rollout name is required" });
  }
  if (req.body.startDate && !parseDate(req.body.startDate)) {
    return res.status(400).json({ message: "Invalid start date" });
  }
  if (req.body.endDate && !parseDate(req.body.endDate)) {
    return res.status(400).json({ message: "Invalid end date" });
  }
  const startDate = parseDate(req.body.startDate);
  const endDate = parseDate(req.body.endDate);
  if (startDate && endDate && endDate <= startDate) {
    return res.status(400).json({ message: "End date must be after start date" });
  }
  if (!Array.isArray(req.body.changes) || req.body.changes.some((change) => !CHANGE_TYPES.has(change))) {
    return res.status(400).json({ message: "Invalid rollout changes" });
  }
  if (req.body.trafficAllocation && !ALLOCATIONS.has(req.body.trafficAllocation)) {
    return res.status(400).json({ message: "Invalid traffic allocation" });
  }

  try {
    const requestedStatus = req.body.status || "Draft";
    const status = requestedStatus === "Launched"
      ? "Launched"
      : startDate
        ? "Scheduled"
        : "Draft";
    const rollout = await Rollout.create({
      storeId: req.store._id,
      name,
      status,
      startDate,
      endDate,
      changes: [...new Set(req.body.changes)],
      trafficAllocation: req.body.trafficAllocation || "All eligible visitors",
      audienceMarkets: Array.isArray(req.body.audienceMarkets)
        ? [...new Set(req.body.audienceMarkets.map(String))]
        : [],
      notes: typeof req.body.notes === "string" ? req.body.notes.trim().slice(0, 5000) : "",
    });
    res.status(201).json({ message: "Rollout created", rollout });
  } catch (error) {
    res.status(500).json({ message: "Could not create rollout" });
  }
}

async function updateRollout(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid rollout ID" });
  }
  try {
    const rollout = await Rollout.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!rollout) return res.status(404).json({ message: "Rollout not found" });

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name || name.length > 200) {
        return res.status(400).json({ message: "Rollout name is required" });
      }
      rollout.name = name;
    }
    if (req.body.status !== undefined) {
      if (!STATUSES.has(req.body.status)) {
        return res.status(400).json({ message: "Invalid rollout status" });
      }
      rollout.status = req.body.status;
    }
    if (req.body.startDate !== undefined) {
      const date = parseDate(req.body.startDate);
      if (req.body.startDate && !date) {
        return res.status(400).json({ message: "Invalid start date" });
      }
      rollout.startDate = date;
    }
    if (req.body.endDate !== undefined) {
      const date = parseDate(req.body.endDate);
      if (req.body.endDate && !date) {
        return res.status(400).json({ message: "Invalid end date" });
      }
      rollout.endDate = date;
    }
    if (rollout.startDate && rollout.endDate && rollout.endDate <= rollout.startDate) {
      return res.status(400).json({ message: "End date must be after start date" });
    }
    if (req.body.changes !== undefined) {
      if (!Array.isArray(req.body.changes) || req.body.changes.some((change) => !CHANGE_TYPES.has(change))) {
        return res.status(400).json({ message: "Invalid rollout changes" });
      }
      rollout.changes = [...new Set(req.body.changes)];
    }
    if (req.body.trafficAllocation !== undefined) {
      if (!ALLOCATIONS.has(req.body.trafficAllocation)) {
        return res.status(400).json({ message: "Invalid traffic allocation" });
      }
      rollout.trafficAllocation = req.body.trafficAllocation;
    }
    if (Array.isArray(req.body.audienceMarkets)) {
      rollout.audienceMarkets = [...new Set(req.body.audienceMarkets.map(String))];
    }
    if (req.body.notes !== undefined) {
      rollout.notes = String(req.body.notes).trim().slice(0, 5000);
    }
    await rollout.save();
    res.json({ message: "Rollout updated", rollout });
  } catch (error) {
    res.status(500).json({ message: "Could not update rollout" });
  }
}

async function deleteRollout(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid rollout ID" });
  }
  const deleted = await Rollout.findOneAndDelete({
    _id: req.params.id,
    storeId: req.store._id,
  });
  if (!deleted) return res.status(404).json({ message: "Rollout not found" });
  res.json({ message: "Rollout deleted" });
}

module.exports = {
  getRollouts,
  getRollout,
  createRollout,
  updateRollout,
  deleteRollout,
};
