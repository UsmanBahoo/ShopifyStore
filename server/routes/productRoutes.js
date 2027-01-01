const express = require("express");
const multer = require("multer");
const path = require("path");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addVariant,
  updateVariant,
  deleteVariant,
  importProducts,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const { optionalProtect, resolveStore } = require("../middleware/storeMiddleware");

const router = express.Router();

const productImportUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (![".csv", ".txt"].includes(ext)) {
      callback(new Error("Only CSV or TXT files can be imported"));
      return;
    }
    callback(null, true);
  },
});

const importProductFile = (req, res, next) =>
  productImportUpload.single("file")(req, res, (error) => {
    if (!error) return next();
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "The CSV file must be smaller than 10MB" });
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ message: 'Upload the CSV in a form field named "file"' });
    }
    return res.status(400).json({ message: error.message });
  });

router.route("/")
  .get(optionalProtect, resolveStore, getProducts)
  .post(protect, resolveStore, createProduct);

router.post("/import", protect, resolveStore, importProductFile, importProducts);

router.route("/:id")
  .get(optionalProtect, resolveStore, getProductById)
  .put(protect, resolveStore, updateProduct)
  .delete(protect, resolveStore, deleteProduct);

// Variants
router.post("/:id/variants", protect, resolveStore, addVariant);
router.route("/:id/variants/:variantId")
  .put(protect, resolveStore, updateVariant)
  .delete(protect, resolveStore, deleteVariant);

module.exports = router;