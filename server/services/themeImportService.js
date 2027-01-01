const yauzl = require("yauzl");
const { HttpError, detectContentType, sanitizeThemePath } = require("../utils/themeUtils");

// Limits (zip-bomb protection). Binary files are stored base64 inside MongoDB
// documents (16MB cap), so a single file may not exceed 8MB; bigger ones
// (videos, huge images) are skipped and the rest of the theme still imports.
const MAX_ENTRIES = 8000; // entries scanned inside the archive
const MAX_FILES = 3000; // theme files actually imported
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_TOTAL_BYTES = 150 * 1024 * 1024; // all theme files together
const MAX_TEXT_BYTES = 12 * 1024 * 1024; // liquid/json/css/js only (kept in version snapshots)
const JUNK = /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini|\.gitkeep|\.gitignore)$/i;
const THEME_ROOTS = new Set([
  "assets",
  "blocks",
  "config",
  "layout",
  "locales",
  "sections",
  "snippets",
  "templates",
]);
const TEXT_EXTENSIONS = new Set([
  ".css",
  ".csv",
  ".html",
  ".js",
  ".json",
  ".liquid",
  ".md",
  ".svg",
  ".toml",
  ".ts",
  ".txt",
  ".xml",
  ".yaml",
  ".yml",
]);

function decodeFile(filePath, data) {
  const extensionStart = filePath.lastIndexOf(".");
  const extension =
    extensionStart === -1 ? "" : filePath.slice(extensionStart).toLowerCase();
  if (!TEXT_EXTENSIONS.has(extension)) {
    return { content: data.toString("base64"), encoding: "base64" };
  }
  try {
    return {
      content: new TextDecoder("utf-8", { fatal: true }).decode(data),
      encoding: "utf8",
    };
  } catch {
    return { content: data.toString("base64"), encoding: "base64" };
  }
}

function settingDefaults(settings = []) {
  return Object.fromEntries(
    settings
      .filter((setting) => setting.id && setting.default !== undefined)
      .map((setting) => [setting.id, setting.default]),
  );
}

function seedEmptyHomepage(files) {
  const homepage = files.find((file) => file.path === "templates/index.json");
  const richText = files.find((file) => file.path === "sections/rich-text.liquid");
  if (!homepage || !richText || homepage.encoding === "base64") return false;

  let template;
  let schema;
  try {
    template = JSON.parse(homepage.content);
    const schemaMatch = richText.content.match(
      /{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/,
    );
    if (!schemaMatch) return false;
    schema = JSON.parse(schemaMatch[1]);
  } catch {
    return false;
  }

  if (
    !template.sections ||
    typeof template.sections !== "object" ||
    Object.keys(template.sections).length > 0
  ) {
    return false;
  }

  const preset = schema.presets?.[0];
  if (!preset || !Array.isArray(preset.blocks) || preset.blocks.length === 0) {
    return false;
  }

  const contentByType = {
    heading: { heading: "Welcome to our store" },
    text: { text: "<p>Discover our latest products and collections.</p>" },
    button: { button_label: "Shop all", button_link: "/collections/all" },
  };
  const blocks = {};
  const blockOrder = [];

  preset.blocks.forEach((presetBlock, index) => {
    const definition = schema.blocks?.find(
      (block) => block.type === presetBlock.type,
    );
    const id = `block_${index + 1}`;
    blocks[id] = {
      type: presetBlock.type,
      settings: {
        ...settingDefaults(definition?.settings),
        ...presetBlock.settings,
        ...contentByType[presetBlock.type],
      },
    };
    blockOrder.push(id);
  });

  template.sections.welcome = {
    type: "rich-text",
    settings: {
      ...settingDefaults(schema.settings),
      ...preset.settings,
    },
    blocks,
    block_order: blockOrder,
  };
  template.order = [...(Array.isArray(template.order) ? template.order : []), "welcome"];
  homepage.content = JSON.stringify(template, null, 2);
  homepage.size = Buffer.byteLength(homepage.content, "utf8");
  homepage.encoding = "utf8";
  return true;
}

function openZip(buffer) {
  return new Promise((resolve, reject) => {
    yauzl.fromBuffer(
      buffer,
      {
        lazyEntries: true,
        validateEntrySizes: true,
        // Windows tools (PowerShell Compress-Archive) store paths with
        // backslashes. strictFileNames would reject those, so we normalise
        // them ourselves and let sanitizeThemePath do the safety checks.
        strictFileNames: false,
      },
      (error, zip) => {
        if (error) reject(new HttpError(400, "The uploaded file is not a valid ZIP archive"));
        else resolve(zip);
      },
    );
  });
}

const normalizeName = (name) => String(name).replace(/\\/g, "/").replace(/^\.\//, "");

/** Pass 1: list entry names only, so we can find where the theme really starts. */
async function listEntries(buffer) {
  const zip = await openZip(buffer);
  return new Promise((resolve, reject) => {
    const entries = [];
    zip.on("error", () => reject(new HttpError(400, "The ZIP archive is invalid or damaged")));
    zip.on("end", () => resolve(entries));
    zip.on("entry", (entry) => {
      if (entries.length >= MAX_ENTRIES) {
        zip.close();
        reject(new HttpError(413, `This ZIP contains more than ${MAX_ENTRIES} entries`));
        return;
      }
      const name = normalizeName(entry.fileName);
      if (!name.endsWith("/")) entries.push(name);
      zip.readEntry();
    });
    zip.readEntry();
  });
}

/**
 * The theme root is the folder that contains layout/theme.liquid.
 * Works for flat zips, zips wrapped in one folder, and ThemeForest-style
 * packages (theme folder + Documentation/ + demo files next to it).
 */
function findThemeRoot(names) {
  const candidates = names
    .filter((name) => name === "layout/theme.liquid" || name.endsWith("/layout/theme.liquid"))
    .filter((name) => !name.startsWith("__MACOSX/") && !name.includes("/__MACOSX/"))
    .map((name) => name.slice(0, name.length - "layout/theme.liquid".length));
  if (!candidates.length) return null;
  candidates.sort((a, b) => a.split("/").length - b.split("/").length || a.length - b.length);
  return candidates[0];
}

function explainMissingTheme(names) {
  const nestedZips = names.filter((name) => /\.zip$/i.test(name));
  if (nestedZips.length) {
    return `layout/theme.liquid was not found, but this ZIP contains another ZIP (${nestedZips[0]}). Extract it first and upload that inner ZIP.`;
  }
  const top = [...new Set(names.map((name) => name.split("/")[0]))].slice(0, 6).join(", ");
  return `This ZIP does not look like a Shopify theme: layout/theme.liquid is missing. Top-level items found: ${top || "(none)"}.`;
}

/** Pass 2: read only the theme files under the detected root. */
async function readThemeFiles(buffer, root) {
  const zip = await openZip(buffer);
  return new Promise((resolve, reject) => {
    const files = [];
    const skipped = [];
    let totalBytes = 0;
    let textBytes = 0;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      zip.close();
      reject(error);
    };

    zip.on("error", () => fail(new HttpError(400, "The ZIP archive is invalid or damaged")));
    zip.on("end", () => {
      if (settled) return;
      settled = true;
      resolve({ files, skipped });
    });

    zip.on("entry", (entry) => {
      if (settled) return;
      const name = normalizeName(entry.fileName);
      if (name.endsWith("/") || !name.startsWith(root)) {
        zip.readEntry();
        return;
      }
      const relative = name.slice(root.length);
      const top = relative.split("/")[0];
      if (
        !THEME_ROOTS.has(top) ||
        relative.split("/").length < 2 ||
        JUNK.test(relative) ||
        relative.includes("__MACOSX/")
      ) {
        zip.readEntry();
        return;
      }

      const cleanPath = sanitizeThemePath(relative);
      if (!cleanPath) {
        fail(new HttpError(400, `The ZIP contains an unsafe or too-long file path: ${relative.slice(0, 80)}`));
        return;
      }
      if (entry.generalPurposeBitFlag & 1) {
        fail(new HttpError(400, "Password-protected ZIP files are not supported"));
        return;
      }
      if (files.length >= MAX_FILES) {
        fail(new HttpError(413, `A theme may contain at most ${MAX_FILES} files`));
        return;
      }
      if (entry.uncompressedSize > MAX_FILE_BYTES) {
        // Too big to store (videos, huge images): skip it, keep importing the rest.
        skipped.push(cleanPath);
        console.warn(`[theme import] skipped ${cleanPath} (larger than ${MAX_FILE_BYTES / 1024 / 1024}MB)`);
        zip.readEntry();
        return;
      }
      totalBytes += entry.uncompressedSize;
      if (totalBytes > MAX_TOTAL_BYTES) {
        fail(new HttpError(413, `The theme is larger than ${MAX_TOTAL_BYTES / 1024 / 1024}MB uncompressed`));
        return;
      }

      zip.openReadStream(entry, (streamError, stream) => {
        if (streamError) {
          fail(new HttpError(400, `${cleanPath} could not be read from the ZIP`));
          return;
        }
        const chunks = [];
        let actualBytes = 0;
        stream.on("data", (chunk) => {
          actualBytes += chunk.length;
          if (actualBytes > MAX_FILE_BYTES) {
            stream.destroy(new HttpError(413, `${cleanPath} exceeds the file size limit`));
            return;
          }
          chunks.push(chunk);
        });
        stream.on("error", (readError) =>
          fail(
            readError instanceof HttpError
              ? readError
              : new HttpError(400, `${cleanPath} could not be read from the ZIP`),
          ),
        );
        stream.on("end", () => {
          if (settled) return;
          const data = Buffer.concat(chunks);
          const decoded = decodeFile(cleanPath, data);
          if (decoded.encoding === "utf8") {
            textBytes += data.length;
            if (textBytes > MAX_TEXT_BYTES) {
              fail(
                new HttpError(
                  413,
                  `The theme's code files (liquid/json/css/js) exceed ${MAX_TEXT_BYTES / 1024 / 1024}MB`,
                ),
              );
              return;
            }
          }
          files.push({
            path: cleanPath,
            ...decoded,
            contentType: detectContentType(cleanPath),
            size: data.length,
          });
          zip.readEntry();
        });
      });
    });
    zip.readEntry();
  });
}

async function importThemeArchive(buffer) {
  const names = await listEntries(buffer);
  const root = findThemeRoot(names);
  if (root === null) throw new HttpError(400, explainMissingTheme(names));

  const { files, skipped } = await readThemeFiles(buffer, root);

  const seen = new Set();
  for (const file of files) {
    if (seen.has(file.path)) {
      throw new HttpError(400, `The ZIP contains a duplicate path: ${file.path}`);
    }
    seen.add(file.path);
  }
  if (!seen.has("layout/theme.liquid")) {
    throw new HttpError(400, "layout/theme.liquid could not be read from this ZIP");
  }
  if (![...seen].some((filePath) => filePath.startsWith("templates/"))) {
    throw new HttpError(400, "This ZIP does not contain a templates/ folder");
  }
  files.skipped = skipped;
  seedEmptyHomepage(files);
  return files;
}

module.exports = { importThemeArchive, seedEmptyHomepage };
