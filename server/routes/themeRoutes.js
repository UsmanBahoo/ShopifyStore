const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const ctrl = require("../controllers/themeController");
const { isValidId, HttpError, errorHandler } = require("../utils/themeUtils");
const { protect } = require("../middleware/authMiddleware");
const { optionalProtect, resolveStore } = require("../middleware/storeMiddleware");
const importUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (path.extname(file.originalname).toLowerCase() !== ".zip") {
      callback(new HttpError(400, "Theme imports must be ZIP files"));
      return;
    }
    callback(null, true);
  },
});

// Turn multer's raw errors into messages a person can act on
const importTheme = (req, res, next) =>
  importUpload.single("theme")(req, res, (error) => {
    if (!error) return next();
    if (error.code === "LIMIT_FILE_SIZE") {
      return next(new HttpError(413, "The ZIP is larger than 100MB. Remove demo images/videos and upload again."));
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return next(new HttpError(400, 'Upload the ZIP in a form field named "theme"'));
    }
    return next(error);
  });

// Reject malformed ObjectIds with 400 instead of a 500 CastError
const idParam = (req, res, next, value) =>
  isValidId(value) ? next() : next(new HttpError(400, "Invalid id"));
router.param("id", idParam);
router.param("listingId", idParam);
router.param("versionId", idParam);

// Static routes first (must be before "/:id")
router.get("/live/data", optionalProtect, resolveStore, ctrl.getLiveThemeData);
router.get("/live/render", optionalProtect, resolveStore, ctrl.renderLiveTheme);
router.get("/live/assets", optionalProtect, resolveStore, ctrl.getLiveThemeAsset);
router.get("/drafts", protect, resolveStore, ctrl.listDrafts);
router.get("/gallery", ctrl.listGallery);
router.post("/generate", protect, resolveStore, ctrl.generateThemes);
router.post("/gallery/:listingId/add", protect, resolveStore, ctrl.addFromGallery);
router.post("/import", protect, resolveStore, importTheme, ctrl.importTheme);

// CRUD
router.post("/", protect, resolveStore, ctrl.createTheme);
router.get("/:id", protect, resolveStore, ctrl.getTheme);
router.get("/:id/sections", protect, resolveStore, ctrl.getSectionDefinitions);
router.get("/:id/render", protect, resolveStore, ctrl.renderTheme);
router.get("/:id/preview", protect, resolveStore, ctrl.renderTheme);
router.post("/:id/preview", protect, resolveStore, ctrl.previewTheme);
router.get("/:id/assets", optionalProtect, resolveStore, ctrl.getThemeAsset);
router.put("/:id", protect, resolveStore, ctrl.updateTheme);
router.post("/:id/publish", protect, resolveStore, ctrl.publishTheme);
router.delete("/:id", protect, resolveStore, ctrl.deleteTheme);

// Files  (GET handles both list and ?path= single file)
router.get("/:id/files", protect, resolveStore, ctrl.getFiles);
router.put("/:id/files", protect, resolveStore, ctrl.saveFile);
router.delete("/:id/files", protect, resolveStore, ctrl.deleteFile);

// Versions
router.get("/:id/versions", protect, resolveStore, ctrl.listVersions);
router.post("/:id/versions/:versionId/restore", protect, resolveStore, ctrl.restoreVersion);

router.use(errorHandler);

module.exports = router;
