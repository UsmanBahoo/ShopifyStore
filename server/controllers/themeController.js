const Theme = require("../model/Theme");
const ThemeFile = require("../model/ThemeFile");
const ThemeVersion = require("../model/ThemeVersion");
const ThemeListing = require("../model/ThemeListing");
const path = require("path");

const service = require("../services/themeService");
const { importThemeArchive } = require("../services/themeImportService");
const { renderThemePage } = require("../services/themeRenderService");
const { buildLiveThemeData, DATA_FILES } = require("../services/themeDataService");
const {
  HttpError,
  asyncHandler,
  slugify,
  detectContentType,
  sanitizeThemePath,
} = require("../utils/themeUtils");
const {
  validateCreateTheme,
  validateGenerate,
  validatePreview,
  validateSaveFile,
  pickUpdatable,
} = require("../validators/themeValidators");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function localeValue(locale, key) {
  const keys = [key, key.replace(/-/g, "_")];
  for (const candidate of keys) {
    const value = candidate
      .split(".")
      .reduce((current, part) => current?.[part], locale);
    if (typeof value === "string") return value;
  }
  const parts = key.split(".");
  const fallback =
    ["name", "label", "content", "info"].includes(parts[parts.length - 1]) &&
    parts.length > 1
      ? parts[parts.length - 2]
      : parts[parts.length - 1];
  return fallback.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function localizeSchema(value, locale) {
  if (typeof value === "string" && value.startsWith("t:")) {
    return localeValue(locale, value.slice(2));
  }
  if (Array.isArray(value)) return value.map((item) => localizeSchema(item, locale));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, localizeSchema(item, locale)]),
    );
  }
  return value;
}

const assetContentTypes = {
  avif: "image/avif",
  css: "text/css; charset=utf-8",
  gif: "image/gif",
  html: "text/html; charset=utf-8",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  js: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
  woff: "font/woff",
  woff2: "font/woff2",
};

/** Find theme or throw 404 */
async function mustFindTheme(id, storeId) {
  const theme = await Theme.findOne({ _id: id, storeId });
  if (!theme) throw new HttpError(404, "Theme not found");
  return theme;
}

async function addMissingBuiltinThemeFiles(themeId) {
  const theme = await Theme.findById(themeId).select("listingId").lean();
  if (!theme?.listingId) return;
  const listing = await ThemeListing.findById(theme.listingId).select("slug").lean();
  if (["horizon", "tinker", "dwell", "savor", "atelier"].includes(listing?.slug)) {
    await service.addMissingStarterFiles(themeId, listing.slug);
  }
}

/** Make slug unique: "my-theme", "my-theme-2", ... */
async function uniqueSlug(base, storeId) {
  const root = slugify(base) || "theme";
  let slug = root;
  let n = 1;
  while (await Theme.exists({ slug, storeId })) {
    n += 1;
    slug = `${root}-${n}`;
  }
  return slug;
}

// GET /api/themes/drafts  (draft + live theme)
exports.listDrafts = asyncHandler(async (req, res) => {
  const themes = await Theme.find({
    storeId: req.store._id,
    status: { $in: ["draft", "published"] },
  })
    .sort({ updatedAt: -1 })
    .lean();
  res.json(themes);
});

// GET /api/themes/:id
exports.getTheme = asyncHandler(async (req, res) => {
  const theme = await Theme.findOne({
    _id: req.params.id,
    storeId: req.store._id,
  }).lean();
  if (!theme) throw new HttpError(404, "Theme not found");
  res.json(theme);
});

exports.renderTheme = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  const html = await renderThemePage(
    req.params.id,
    req.query.path || "/",
    {},
    req.store.handle,
  );
  res.json({ html });
});

exports.previewTheme = asyncHandler(async (req, res) => {
  const errors = validatePreview(req.body);
  if (errors.length) throw new HttpError(400, errors.join(", "));
  await mustFindTheme(req.params.id, req.store._id);
  const { path: filePath, content } = req.body;
  if (
    filePath !== "config/settings_data.json" &&
    !(await ThemeFile.exists({ theme: req.params.id, path: filePath }))
  ) {
    throw new HttpError(404, "Preview file not found");
  }
  const html = await renderThemePage(req.params.id, req.query.path || "/", {
    [filePath]: content,
  }, req.store.handle);
  res.json({ html });
});

// The storefront calls this for every page. When the published theme has no template for the page
// (e.g. /products, /products/:id), answer 200 with html:null so the storefront shows its built-in page
// without the browser logging a "404 Not Found" error for every navigation.
// GET /api/themes/live/data  -> JSON of the published theme for the client website.
// Public + never cached, so an admin "Save" shows up on the next client poll.
exports.getLiveThemeData = asyncHandler(async (req, res) => {
  res.set("Cache-Control", "no-store");
  const theme = await Theme.findOne({
    storeId: req.store._id,
    status: "published",
  }).select("_id name").lean();
  if (!theme) return res.json({ published: false });
  const files = await ThemeFile.find({
    theme: theme._id,
    encoding: { $ne: "base64" },
    path: DATA_FILES,
  })
    .select("path content updatedAt")
    .lean();
  res.json(buildLiveThemeData(theme, files));
});

exports.renderLiveTheme = asyncHandler(async (req, res) => {
  const theme = await Theme.findOne({
    storeId: req.store._id,
    status: "published",
  }).select("_id").lean();
  if (!theme) return res.json({ html: null, reason: "No published theme" });
  try {
    const html = await renderThemePage(
      theme._id,
      req.query.path || "/",
      {},
      req.store.handle,
    );
    res.json({ html });
  } catch (error) {
    if (error instanceof HttpError && error.statusCode === 404) {
      return res.json({ html: null, reason: error.message });
    }
    throw error;
  }
});

exports.getSectionDefinitions = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  const [files, localeFile] = await Promise.all([
    ThemeFile.find({
      theme: req.params.id,
      path: /^sections\/[^/]+\.liquid$/,
      encoding: { $ne: "base64" },
    })
      .select("path content")
      .sort({ path: 1 })
      .lean(),
    ThemeFile.findOne({
      theme: req.params.id,
      path: "locales/en.default.json",
      encoding: { $ne: "base64" },
    })
      .select("content")
      .lean(),
  ]);
  let locale = {};
  try {
    locale = localeFile ? JSON.parse(localeFile.content) : {};
  } catch {
    locale = {};
  }

  const definitions = files.map((file) => {
    const type = path.basename(file.path, ".liquid");
    const schemaMatch = file.content.match(
      /{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/,
    );
    if (!schemaMatch) {
      return {
        type,
        name: type,
        settings: [],
        blocks: [],
        presets: [],
        schemaError: "This section has no schema.",
      };
    }

    try {
      const schema = localizeSchema(JSON.parse(schemaMatch[1]), locale);
      return {
        type,
        name: typeof schema.name === "string" ? schema.name : type,
        settings: Array.isArray(schema.settings) ? schema.settings : [],
        blocks: Array.isArray(schema.blocks) ? schema.blocks : [],
        presets: Array.isArray(schema.presets) ? schema.presets : [],
        maxBlocks: schema.max_blocks,
        limit: schema.limit,
      };
    } catch {
      return {
        type,
        name: type,
        settings: [],
        blocks: [],
        presets: [],
        schemaError: "The section schema contains invalid JSON.",
      };
    }
  });

  res.json(definitions);
});

async function sendThemeAsset(themeId, req, res) {
  const clean = sanitizeThemePath(String(req.query.path || ""));
  if (!clean || !clean.startsWith("assets/")) {
    throw new HttpError(400, "Invalid asset path");
  }
  const file = await ThemeFile.findOne({ theme: themeId, path: clean }).lean();
  if (!file) throw new HttpError(404, "Theme asset not found");
  const extension = path.extname(clean).slice(1).toLowerCase();
  const content =
    file.encoding === "base64"
      ? Buffer.from(file.content, "base64")
      : Buffer.from(file.content, "utf8");
  res
    .set("Cache-Control", "no-store")
    .set("X-Content-Type-Options", "nosniff")
    .type(assetContentTypes[extension] || "application/octet-stream")
    .send(content);
}

exports.getThemeAsset = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  await sendThemeAsset(req.params.id, req, res);
});

exports.getLiveThemeAsset = asyncHandler(async (req, res) => {
  const theme = await Theme.findOne({
    storeId: req.store._id,
    status: "published",
  }).select("_id").lean();
  if (!theme) throw new HttpError(404, "No published theme");
  await sendThemeAsset(theme._id, req, res);
});

// POST /api/themes   body: { name, slug?, description?, starter? }
exports.createTheme = asyncHandler(async (req, res) => {
  const errors = validateCreateTheme(req.body);
  if (errors.length) throw new HttpError(400, errors.join(", "));

  const { name, slug, description, starter } = req.body;
  const finalSlug = slug ? slugify(slug) : await uniqueSlug(name, req.store._id);
  if (!finalSlug) throw new HttpError(400, "Invalid slug");
  if (await Theme.exists({ slug: finalSlug, storeId: req.store._id }))
    throw new HttpError(409, "A theme with this slug already exists");

  const theme = await Theme.create({
    storeId: req.store._id,
    name: name.trim(),
    slug: finalSlug,
    description,
    status: "draft",
  });
  // New themes start with the Meridian starter files (send starter:false for empty)
  if (starter !== false) await service.seedFromDisk(theme._id);
  res.status(201).json(theme);
});

// PUT /api/themes/:id
exports.updateTheme = asyncHandler(async (req, res) => {
  const data = pickUpdatable(req.body);
  if (data.name !== undefined && String(data.name).trim().length < 2)
    throw new HttpError(400, "name must be at least 2 chars");
  const theme = await Theme.findOneAndUpdate(
    { _id: req.params.id, storeId: req.store._id },
    data,
    {
    new: true,
    runValidators: true,
    },
  );
  if (!theme) throw new HttpError(404, "Theme not found");
  res.json(theme);
});

// POST /api/themes/:id/publish  (only one live theme at a time)
exports.publishTheme = asyncHandler(async (req, res) => {
  const theme = await mustFindTheme(req.params.id, req.store._id);
  await service.createVersion(theme._id, "Published");

  await Theme.updateMany(
    { storeId: req.store._id, _id: { $ne: theme._id }, status: "published" },
    { status: "draft", isDefault: false }
  );
  theme.status = "published";
  theme.isDefault = true;
  await theme.save();
  res.json(theme);
});

// DELETE /api/themes/:id
exports.deleteTheme = asyncHandler(async (req, res) => {
  const theme = await mustFindTheme(req.params.id, req.store._id);
  if (theme.status === "published")
    throw new HttpError(409, "Live theme cannot be deleted – publish another theme first");

  await Promise.all([
    ThemeFile.deleteMany({ theme: theme._id }),
    ThemeVersion.deleteMany({ theme: theme._id }),
    theme.deleteOne(),
  ]);
  res.json({ message: "Theme deleted" });
});

// GET /api/themes/gallery?q=&tag=
exports.listGallery = asyncHandler(async (req, res) => {
  const filter = {};
  if (typeof req.query.q === "string" && req.query.q.trim())
    filter.name = new RegExp(escapeRegex(req.query.q.trim()), "i");
  if (typeof req.query.tag === "string" && req.query.tag.trim())
    filter.tags = req.query.tag.trim();
  const listings = await ThemeListing.find(filter)
    .sort({ isFeatured: -1, name: 1 })
    .lean();
  res.json(listings);
});

// POST /api/themes/gallery/:listingId/add
exports.addFromGallery = asyncHandler(async (req, res) => {
  const listing = await ThemeListing.findById(req.params.listingId);
  if (!listing) throw new HttpError(404, "Listing not found");

  const theme = await Theme.create({
    storeId: req.store._id,
    name: listing.name,
    slug: await uniqueSlug(listing.slug, req.store._id),
    status: "draft",
    listingId: listing._id,
    previewImage: listing.previewImage,
  });
  await service.seedFromDisk(
    theme._id,
    ["horizon", "tinker", "dwell", "savor", "atelier"].includes(listing.slug) ? listing.slug : "meridian",
  );
  await service.createVersion(theme._id, "Initial");
  await ThemeListing.updateOne({ _id: listing._id }, { $inc: { downloadCount: 1 } });

  res.status(201).json(await Theme.findById(theme._id).lean());
});

// POST /api/themes/generate  (AI stub – creates a draft from the prompt)
exports.generateThemes = asyncHandler(async (req, res) => {
  const errors = validateGenerate(req.body);
  if (errors.length) throw new HttpError(400, errors.join(", "));
  const prompt = req.body.prompt.trim();

  // TODO: call a real LLM here and write the generated files into ThemeFile.
  // For now we create one draft seeded from the starter theme.
  const name = `AI: ${prompt}`.slice(0, 80);
  const theme = await Theme.create({
    storeId: req.store._id,
    name,
    slug: await uniqueSlug(`ai-${prompt}`.slice(0, 40), req.store._id),
    description: prompt,
    status: "draft",
    settings: { prompt, generated: true },
  });
  await service.seedFromDisk(theme._id);

  res.status(201).json({
    message: "Draft theme created",
    prompt,
    themes: [theme],
  });
});

// POST /api/themes/import  multipart/form-data: theme=<zip>, name?=<theme name>
exports.importTheme = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose a ZIP theme file to import");
  const files = await importThemeArchive(req.file.buffer);
  const archiveName = path.basename(req.file.originalname || "imported-theme.zip");
  const fallbackName = path
    .basename(archiveName, path.extname(archiveName))
    .replace(/[_-]+/g, " ")
    .trim()
    .slice(0, 80);
  const name =
    typeof req.body?.name === "string" && req.body.name.trim()
      ? req.body.name.trim()
      : fallbackName || "Imported theme";
  if (name.length < 2 || name.length > 80) {
    throw new HttpError(400, "Theme name must be between 2 and 80 characters");
  }

  const theme = await Theme.create({
    storeId: req.store._id,
    name,
    slug: await uniqueSlug(name, req.store._id),
    description: "Imported from a ZIP archive",
    status: "draft",
  });

  try {
    await ThemeFile.insertMany(
      files.map((file) => ({
        theme: theme._id,
        path: file.path,
        content: file.content,
        contentType: file.contentType,
        encoding: file.encoding,
        size: file.size,
      }))
    );
    await service.createVersion(theme._id, "Imported");
  } catch (error) {
    await Promise.all([
      ThemeFile.deleteMany({ theme: theme._id }),
      ThemeVersion.deleteMany({ theme: theme._id }),
      theme.deleteOne(),
    ]);
    throw error;
  }

  const created = await Theme.findById(theme._id).lean();
  // files larger than 8MB (videos etc.) are skipped; tell the client which ones
  res.status(201).json(files.skipped?.length ? { ...created, skippedFiles: files.skipped } : created);
});

/* ------------------------------ Files ------------------------------ */

// GET /api/themes/:id/files            -> list (optional ?prefix=templates/)
// GET /api/themes/:id/files?path=...   -> single file with content
exports.getFiles = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  const { path: filePath, prefix } = req.query;

  if (filePath === undefined && !prefix) {
    await addMissingBuiltinThemeFiles(req.params.id);
  }

  if (filePath !== undefined) {
    const clean = sanitizeThemePath(String(filePath));
    if (!clean) throw new HttpError(400, "Invalid file path");
    const file = await ThemeFile.findOne({ theme: req.params.id, path: clean }).lean();
    if (!file) throw new HttpError(404, "File not found");
    return res.json(file);
  }

  const filter = { theme: req.params.id };
  if (typeof prefix === "string" && prefix) {
    filter.path = new RegExp(`^${escapeRegex(prefix)}`);
  }
  const files = await ThemeFile.find(filter)
    .select("path contentType encoding size updatedAt")
    .sort({ path: 1 })
    .lean();
  res.json(files);
});

// PUT /api/themes/:id/files   body: { path, content }
exports.saveFile = asyncHandler(async (req, res) => {
  const clean = sanitizeThemePath(req.body.path);
  if (!clean) throw new HttpError(400, "Invalid file path");
  const errors = validateSaveFile(req.body);
  if (errors.length) throw new HttpError(400, errors.join(", "));
  await mustFindTheme(req.params.id, req.store._id);

  const { content } = req.body;
  const file = await ThemeFile.findOneAndUpdate(
    { theme: req.params.id, path: clean },
    {
      content,
      contentType: detectContentType(clean),
      encoding: "utf8",
      size: Buffer.byteLength(content),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );
  await Theme.updateOne({ _id: req.params.id }, { $set: { updatedAt: new Date() } });
  res.json(file);
});

// DELETE /api/themes/:id/files?path=...
exports.deleteFile = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  const clean = sanitizeThemePath(String(req.query.path || ""));
  if (!clean) throw new HttpError(400, "Invalid file path");
  const result = await ThemeFile.deleteOne({ theme: req.params.id, path: clean });
  if (!result.deletedCount) throw new HttpError(404, "File not found");
  res.json({ message: "File deleted" });
});

/* ----------------------------- Versions ----------------------------- */

// GET /api/themes/:id/versions
exports.listVersions = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  const versions = await ThemeVersion.find({ theme: req.params.id })
    .select("-snapshot")
    .sort({ createdAt: -1 })
    .lean();
  res.json(versions);
});

// POST /api/themes/:id/versions/:versionId/restore
exports.restoreVersion = asyncHandler(async (req, res) => {
  await mustFindTheme(req.params.id, req.store._id);
  const result = await service.restoreVersion(req.params.id, req.params.versionId);
  if (!result) throw new HttpError(404, "Version not found");
  res.json(result);
});
