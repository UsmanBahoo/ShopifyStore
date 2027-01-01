const reports = require("../constants/reports");

const listReports = async (req, res) => {
  try {
    const search = String(req.query.search || "").trim().toLowerCase();
    const category = String(req.query.category || "").trim();
    const sortOrder = req.query.sort === "desc" ? -1 : 1;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

    const filtered = reports
      .filter((report) => !category || category === "All" || report.category === category)
      .filter((report) => !search || report.name.toLowerCase().includes(search))
      .sort((a, b) => a.name.localeCompare(b.name) * sortOrder);

    const total = filtered.length;
    const start = (page - 1) * limit;
    res.json({
      reports: filtered.slice(start, start + limit),
      categories: [...new Set(reports.map((report) => report.category))].sort(),
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listReports };
