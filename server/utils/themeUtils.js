const mongoose = require("mongoose");

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const isValidId = (value) =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value) &&
  mongoose.Types.ObjectId.isValid(value);

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const detectContentType = (filePath) => {
  const extension = filePath.split(".").pop().toLowerCase();
  return (
    {
      liquid: "liquid",
      json: "json",
      css: "css",
      js: "js",
      svg: "svg",
    }[extension] || "other"
  );
};

const sanitizeThemePath = (value) => {
  if (
    typeof value !== "string" ||
    !value ||
    value.length > 240 ||
    value.includes("\\") ||
    /[\0-\x1f]/.test(value)
  ) {
    return null;
  }
  if (value.startsWith("/") || /^[a-z]:/i.test(value)) return null;
  const segments = value.split("/");
  if (
    segments.some(
      (segment) =>
        !segment || segment.length > 120 || segment === "." || segment === "..",
    )
  ) {
    return null;
  }
  return value;
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const uploadStatus =
    err.code === "LIMIT_FILE_SIZE"
      ? 413
      : err.code && err.code.startsWith("LIMIT_")
        ? 400
        : null;
  const statusCode = err.statusCode || err.status || uploadStatus || 500;
  res.status(statusCode).json({
    message: err.message || "Internal server error",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = {
  HttpError,
  asyncHandler,
  detectContentType,
  errorHandler,
  isValidId,
  sanitizeThemePath,
  slugify,
};
