const fs = require("fs/promises");
const path = require("path");

const Theme = require("../model/Theme");
const ThemeFile = require("../model/ThemeFile");
const ThemeVersion = require("../model/ThemeVersion");
const { detectContentType } = require("../utils/themeUtils");

const starterDirectories = {
  horizon: path.join(__dirname, "..", "themes", "horizon"),
  tinker: path.join(__dirname, "..", "themes", "tinker"),
  dwell: path.join(__dirname, "..", "themes", "dwell"),
  savor: path.join(__dirname, "..", "themes", "savor"),
  atelier: path.join(__dirname, "..", "themes", "atelier"),
  meridian: path.join(__dirname, "..", "themes", "meridian"),
};

const BINARY_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp", "avif", "ico", "woff", "woff2", "ttf", "otf"]);
const isBinaryFile = (name) => BINARY_EXTENSIONS.has(path.extname(name).slice(1).toLowerCase());

async function collectFiles(directory, relativeDirectory = "") {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = relativeDirectory
      ? `${relativeDirectory}/${entry.name}`
      : entry.name;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath, relativePath)));
    } else if (entry.isFile() && entry.name !== ".gitkeep") {
      // Images/fonts are stored base64-encoded so they are not corrupted by utf8 decoding.
      const binary = isBinaryFile(entry.name);
      const buffer = await fs.readFile(fullPath);
      files.push({
        path: relativePath,
        encoding: binary ? "base64" : "utf8",
        content: binary ? buffer.toString("base64") : buffer.toString("utf8"),
        size: buffer.length,
      });
    }
  }

  return files;
}

exports.seedFromDisk = async (themeId, starterName = "meridian") => {
  const starterDirectory = starterDirectories[starterName];
  if (!starterDirectory) throw new Error(`Unknown theme starter: ${starterName}`);
  const files = await collectFiles(starterDirectory);
  if (files.length === 0) throw new Error("Theme starter files were not found");

  await ThemeFile.bulkWrite(
    files.map((file) => ({
      updateOne: {
        filter: { theme: themeId, path: file.path },
        update: {
          $set: {
            content: file.content,
            contentType: detectContentType(file.path),
            encoding: file.encoding,
            size: file.size,
          },
        },
        upsert: true,
      },
    }))
  );
};

exports.addMissingStarterFiles = async (themeId, starterName = "meridian") => {
  const starterDirectory = starterDirectories[starterName];
  if (!starterDirectory) throw new Error(`Unknown theme starter: ${starterName}`);
  const files = await collectFiles(starterDirectory);
  if (files.length === 0) throw new Error("Theme starter files were not found");

  await ThemeFile.bulkWrite(
    files.map((file) => ({
      updateOne: {
        filter: { theme: themeId, path: file.path },
        update: {
          $setOnInsert: {
            content: file.content,
            contentType: detectContentType(file.path),
            encoding: file.encoding,
            size: file.size,
          },
        },
        upsert: true,
      },
    }))
  );
};

exports.createVersion = async (themeId, label) => {
  // Binary assets (images/fonts, base64) are not copied into the snapshot: one
  // MongoDB document is limited to 16MB, so a theme with images would otherwise
  // fail to import. Binary files are left untouched when a version is restored.
  const files = await ThemeFile.find({ theme: themeId, encoding: { $ne: "base64" } })
    .select("path content contentType encoding size")
    .lean();
  const version = await ThemeVersion.create({
    theme: themeId,
    version: String(Date.now()),
    label,
    snapshot: files,
  });
  await Theme.updateOne({ _id: themeId }, { currentVersion: version._id });
  return version;
};

exports.restoreVersion = async (themeId, versionId) => {
  const version = await ThemeVersion.findOne({ _id: versionId, theme: themeId }).lean();
  if (!version) return null;

  const files = Array.isArray(version.snapshot) ? version.snapshot : [];
  if (files.length) {
    await ThemeFile.bulkWrite(
      files.map((file) => ({
        updateOne: {
          filter: { theme: themeId, path: file.path },
          update: {
            $set: {
              content: file.content,
              contentType: file.contentType,
              encoding: file.encoding || "utf8",
              size: file.size,
            },
          },
          upsert: true,
        },
      }))
    );
    await ThemeFile.deleteMany({
      theme: themeId,
      encoding: { $ne: "base64" },
      path: { $nin: files.map((file) => file.path) },
    });
  } else {
    await ThemeFile.deleteMany({ theme: themeId, encoding: { $ne: "base64" } });
  }

  await exports.createVersion(themeId, `Restored ${version.label || version.version}`);
  return Theme.findById(themeId).lean();
};
