const { Liquid } = require("liquidjs");
const sanitizeHtml = require("sanitize-html");
const Theme = require("../model/Theme");
const ThemeFile = require("../model/ThemeFile");
const Product = require("../model/Product");
const Collection = require("../model/Collection");
const MetaField = require("../model/MetaField");
const { HttpError, sanitizeThemePath, slugify } = require("../utils/themeUtils");

class ThemeMemoryFS {
  constructor(files) {
    this.files = files;
    this.sep = "/";
  }

  async exists(filePath) {
    return this.existsSync(filePath);
  }

  existsSync(filePath) {
    return Object.prototype.hasOwnProperty.call(this.files, filePath);
  }

  async readFile(filePath) {
    return this.readFileSync(filePath);
  }

  readFileSync(filePath) {
    if (!this.existsSync(filePath)) throw new Error(`Theme file not found: ${filePath}`);
    return this.files[filePath];
  }

  dirname(filePath) {
    return filePath.split("/").slice(0, -1).join("/");
  }

  resolve(directory, file, extension) {
    const segments = directory === "." ? [] : directory.split("/").filter(Boolean);
    for (const segment of file.split("/")) {
      if (!segment || segment === ".") continue;
      if (segment === "..") segments.pop();
      else segments.push(segment);
    }
    let resolved = segments.join("/");
    if (extension && !/\.[^/]+$/.test(resolved)) resolved += extension;
    return resolved;
  }
}

function parseJson(content, fallback = {}) {
  try {
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

function getNestedValue(value, path) {
  return path.split(".").reduce((current, key) => current?.[key], value);
}

function colorDrop(value) {
  if (typeof value !== "string") return value;
  const match = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return value;
  const hex =
    match[1].length === 3
      ? [...match[1]].map((digit) => digit + digit).join("")
      : match[1];
  const channels = hex.match(/.{2}/g).map((channel) => parseInt(channel, 16));
  return {
    hex: `#${hex.toUpperCase()}`,
    rgb: channels.join(", "),
    red: channels[0],
    green: channels[1],
    blue: channels[2],
    alpha: 1,
  };
}

function fontDrop(value) {
  if (typeof value !== "string") return value;
  const match = value.match(/^(.+)_([ni])([1-9])$/);
  if (!match) return value;
  return {
    family: match[1].replace(/_/g, " "),
    fallback_families: "sans-serif",
    style: match[2] === "i" ? "italic" : "normal",
    weight: Number(match[3]) * 100,
  };
}

function hydrateSettings(settings = {}, schema = []) {
  const result = { ...settings };
  for (const definition of schema) {
    const value = result[definition.id];
    if (definition.type === "font_picker") {
      result[definition.id] = fontDrop(value);
    } else if (definition.type === "color") {
      result[definition.id] = colorDrop(value);
    } else if (
      definition.type === "color_scheme_group" &&
      value &&
      typeof value === "object"
    ) {
      const schemes = Object.entries(value).map(([name, scheme]) => ({
        ...scheme,
        id: name,
        settings: hydrateSettings(scheme.settings, definition.definition || []),
      }));
      for (const scheme of schemes) schemes[scheme.id] = scheme;
      result[definition.id] = schemes;
    }
  }
  return result;
}

function createTranslator(files) {
  const localePath = Object.keys(files)
    .filter((filePath) => /^locales\/[^/]+\.json$/.test(filePath))
    .sort((left, right) =>
      Number(right.endsWith("en.default.json")) -
      Number(left.endsWith("en.default.json")),
    )[0];
  const locale = localePath ? parseJson(files[localePath], {}) : {};

  return (key, options = {}) => {
    const translation = getNestedValue(locale, String(key));
    if (typeof translation !== "string") return key;
    return translation.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, name) =>
      options[name] === undefined ? match : String(options[name]),
    );
  };
}

function sectionDefaults(source) {
  const schema = source.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/);
  if (!schema) return {};
  const parsed = parseJson(schema[1], null);
  if (!parsed) return {};
  const defaults = (parsed.settings || []).reduce((values, setting) => {
    if (setting.id && setting.default !== undefined) values[setting.id] = setting.default;
    return values;
  }, {});
  return hydrateSettings(defaults, parsed.settings);
}

function removeSectionSchema(source) {
  return source
    .replace(/{%-?\s*schema\s*-?%}[\s\S]*?{%-?\s*endschema\s*-?%}/g, "")
    .replace(
      /{%-?\s*stylesheet\s*-?%}([\s\S]*?){%-?\s*endstylesheet\s*-?%}/g,
      "<style>$1</style>",
    )
    .replace(
      /{%-?\s*javascript\s*-?%}([\s\S]*?){%-?\s*endjavascript\s*-?%}/g,
      "<script>$1</script>",
    );
}

function preprocessLiquidSource(source) {
  return source
    .replace(/{%-?\s*doc\s*-?%}[\s\S]*?{%-?\s*enddoc\s*-?%}/g, "")
    .replace(
      /{%-?\s*style\s*-?%}([\s\S]*?){%-?\s*endstyle\s*-?%}/g,
      "<style>$1</style>",
    );
}

function formatProduct(product) {
  const image = product.imageUrl || product.media?.[0]?.url || "";
  const price = Math.round(Number(product.price || 0) * 100);
  const variants = (product.variants || []).map((variant) => ({
    id: String(variant._id),
    title: variant.title,
    option1: variant.option,
    price: Math.round(Number(variant.price || 0) * 100),
    available: Number(variant.inventory || 0) > 0,
    sku: variant.sku || "",
    featured_image: variant.img ? { src: variant.img } : null,
  }));
  return {
    id: String(product._id),
    handle: slugify(product.title),
    title: product.title,
    description: product.description || "",
    vendor: product.vendor || "",
    type: product.type || "",
    price,
    price_min: price,
    price_max: price,
    compare_at_price: Math.round(Number(product.compareAtPrice || 0) * 100),
    available: product.status === "Active" && (product.sellOutOfStock || product.quantity > 0),
    url: `/products/${product._id}`,
    featured_image: image ? { src: image, alt: product.title } : null,
    images: image ? [{ src: image, alt: product.title }] : [],
    variants,
    options: product.options || [],
    tags: product.tags || [],
  };
}

function formatCollection(collection, productMap) {
  const products = (collection.products || [])
    .map((id) => productMap.get(String(id)))
    .filter(Boolean);
  const image = collection.image || products[0]?.featured_image?.src || "";
  return {
    id: String(collection._id),
    handle: slugify(collection.title),
    title: collection.title,
    description: collection.description || "",
    url: `/collections/${collection._id}`,
    image: image ? { src: image, alt: collection.title } : null,
    products,
    products_count: products.length,
  };
}

function createAssetUrl(themeKey, value, storeHandle) {
  const fileName = String(value || "").replace(/^\/?assets\//, "");
  if (!fileName) return "";
  const assetPath = sanitizeThemePath(`assets/${fileName}`);
  if (!assetPath) return "";
  const query = new URLSearchParams({ path: assetPath });
  if (storeHandle) query.set("store", storeHandle);
  return `/api/themes/${themeKey}/assets?${query}`;
}

function removeInvalidPreloadLinks(html) {
  return html.replace(/<link\b[^>]*>/gi, (tag) => {
    const relMatch = tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if ((relMatch?.[1] || relMatch?.[2] || relMatch?.[3] || "").toLowerCase() !== "preload") {
      return tag;
    }
    const hrefMatch = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const href = hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3];
    return !href || href === "#" ? "" : tag;
  });
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function storefrontFields(definitions = []) {
  return definitions
    .filter((definition) => {
      const options = definition.options || {};
      return options.storefront === true || options.storefrontApi === true;
    })
    .flatMap((definition) => definition.fields || []);
}

function sanitizeMetafieldValue(value) {
  if (Array.isArray(value)) return value.map(sanitizeMetafieldValue);
  return typeof value === "string" ? sanitizeHtml(value) : value;
}

function renderProductMetafields(product) {
  const fields = product.metafieldFields || [];
  const values = fields
    .map((field) => {
      const value = product.metafields?.[field.key];
      if (value === undefined || value === null || value === "") return null;
      const text = Array.isArray(value)
        ? value.map((item) => String(item)).join(", ")
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);
      if (!text.trim()) return null;
      return `<div class="store-product-metafield"><dt>${escapeHtml(field.label)}</dt><dd>${sanitizeHtml(text).replace(/\r?\n/g, "<br>")}</dd></div>`;
    })
    .filter(Boolean);

  if (!values.length) return "";
  return `<style>.store-product-metafields{max-width:1200px;margin:32px auto;padding:24px;border-top:1px solid #e5e5e5;color:#222}.store-product-metafields h2{margin:0 0 16px;font-size:20px;font-weight:600}.store-product-metafields dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:0}.store-product-metafield dt{margin-bottom:4px;color:#666;font-size:12px}.store-product-metafield dd{margin:0;font-size:14px;line-height:1.5;white-space:normal}</style><section class="store-product-metafields" aria-label="Product details"><h2>Product details</h2><dl>${values.join("")}</dl></section>`;
}

function appendCustomNavigation(html, items) {
  if (!Array.isArray(items) || items.length === 0) return html;
  const links = items
    .filter((item) => String(item?.label || "").trim())
    .map((item) => {
      const url = String(item.url || "").trim();
      const safeUrl = /^(?:\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(url)
        ? url
        : "#";
      return `<a href="${escapeAttribute(safeUrl)}">${escapeAttribute(item.label.trim())}</a>`;
    })
    .join("");
  if (!links) return html;

  const nav = /<nav\b([^>]*)>([\s\S]*?)<\/nav>/i;
  if (nav.test(html)) {
    return html.replace(nav, (match, attributes, contents) =>
      `<nav${attributes}>${contents.replace(/<a\b[^>]*>\s*<\/a>/gi, "")}${links}</nav>`,
    );
  }

  const navMarkup = `<nav class="theme-custom-nav" aria-label="Main menu">${links}</nav>`;
  if (/<\/header>/i.test(html)) {
    return html.replace(/<\/header>/i, `${navMarkup}</header>`);
  }
  return `${navMarkup}${html}`;
}

async function renderThemeBlock(liquid, files, block, scope) {
  const type = String(block?.type || "");
  if (!/^[a-zA-Z0-9_-]+$/.test(type)) return "";
  const source = files[`blocks/${type}.liquid`];
  if (!source) return "";
  const blockId = String(block.id || type);
  return liquid.parseAndRender(removeSectionSchema(source), {
    ...scope,
    block: {
      ...block,
      shopify_attributes: `data-shopify-editor-block="${escapeAttribute(blockId)}"`,
    },
  });
}

function createEngine(files, themeKey, storeHandle) {
  const liquid = new Liquid({
    fs: new ThemeMemoryFS(files),
    root: ["."],
    partials: ["snippets"],
    layouts: ["layout"],
    extname: ".liquid",
    strictFilters: false,
    strictVariables: false,
    relativeReference: false,
    renderLimit: 1500,
    memoryLimit: 10_000_000,
  });

  liquid.registerFilter("asset_url", (value) => createAssetUrl(themeKey, value, storeHandle));
  liquid.registerFilter("asset_img_url", (value) => createAssetUrl(themeKey, value, storeHandle));
  liquid.registerFilter("file_url", (value) => createAssetUrl(themeKey, value, storeHandle));
  liquid.registerFilter("font_url", (value) => {
    const filePath = sanitizeThemePath(`assets/${String(value || "").replace(/^\/?assets\//, "")}`);
    return filePath ? createAssetUrl(themeKey, filePath, storeHandle) : "";
  });
  liquid.registerFilter("font_modify", (font, property, value) => {
    if (!font || typeof font !== "object") return font;
    if (property === "weight") {
      return { ...font, weight: value === "bold" ? 700 : Number(value) || font.weight };
    }
    if (property === "style") return { ...font, style: value };
    return font;
  });
  liquid.registerFilter("font_face", () => "");
  liquid.registerFilter("inline_asset_content", (value) => {
    const filePath = sanitizeThemePath(`assets/${String(value || "").replace(/^\/?assets\//, "")}`);
    return filePath ? files[filePath] || "" : "";
  });
  liquid.registerFilter("stylesheet_tag", (value) =>
    value ? `<link rel="stylesheet" href="${String(value).replace(/"/g, "&quot;")}">` : "",
  );
  liquid.registerFilter("script_tag", (value) =>
    value ? `<script src="${String(value).replace(/"/g, "&quot;")}"></script>` : "",
  );
  liquid.registerFilter("image_url", (value) => {
    if (typeof value === "string" && value.startsWith("assets/")) {
      return createAssetUrl(themeKey, value, storeHandle);
    }
    return value?.src || value?.url || value || "";
  });
  liquid.registerFilter("img_url", (value) => {
    if (typeof value === "string" && value.startsWith("assets/")) {
      return createAssetUrl(themeKey, value, storeHandle);
    }
    return value?.src || value?.url || value || "";
  });
  liquid.registerFilter("image_tag", (value, options = {}) => {
    const src = String(value?.src || value?.url || value || "");
    if (!/^(https?:\/\/|\/|data:image\/)/i.test(src)) return "";
    const attributes = Object.entries(options || {})
      .filter(([name]) => /^[a-zA-Z_:][\w:.-]*$/.test(name) && name !== "src")
      .map(
        ([name, attributeValue]) =>
          `${name}="${String(attributeValue).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`,
      );
    return `<img src="${src.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" ${attributes.join(" ")}>`;
  });
  // Store currency is PKR. Values arrive as "cents" (price * 100), so divide by 100.
  const formatPkr = (value) => {
    const amount = Number(value || 0) / 100;
    const hasDecimals = Math.abs(amount % 1) > 0.000001;
    return `Rs ${amount.toLocaleString("en-US", {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    })}`;
  };
  liquid.registerFilter("money", (value) => formatPkr(value));
  liquid.registerFilter("money_with_currency", (value) => `${formatPkr(value)} PKR`);
  liquid.registerFilter("money_without_currency", (value) =>
    (Number(value || 0) / 100).toFixed(2),
  );
  liquid.registerFilter("t", createTranslator(files));

  liquid.registerTag("form", {
    parse(token, remainTokens) {
      const typeMatch = token.args.match(/^\s*(['"])(.*?)\1/);
      this.formType = typeMatch?.[2] || "preview";
      this.attributes = ["id", "class"]
        .map((name) => {
          const match = token.args.match(
            new RegExp(`\\b${name}\\s*:\\s*(['"])(.*?)\\1`),
          );
          return match ? ` ${name}="${escapeAttribute(match[2])}"` : "";
        })
        .join("");
      this.templates = [];
      const stream = this.liquid.parser
        .parseStream(remainTokens)
        .on("tag:endform", (endToken) => {
          if (endToken.args.trim()) {
            throw new Error("endform tag does not accept arguments");
          }
          stream.stop();
        })
        .on("template", (template) => this.templates.push(template))
        .on("end", () => {
          throw new Error(`tag ${token.getText()} not closed`);
        });
      stream.start();
    },
    *render(context) {
      const html = yield this.liquid.renderer.renderTemplates(this.templates, context);
      return `<form action="#" method="post" data-preview-form="${escapeAttribute(
        this.formType,
      )}" onsubmit="return false"${this.attributes}>${html}</form>`;
    },
  });

  liquid.registerTag("paginate", {
    parse(token, remainTokens) {
      const sizeMatch = token.args.match(/\bby\s+(\d+)/);
      this.pageSize = sizeMatch ? Number(sizeMatch[1]) : 20;
      this.templates = [];
      const stream = this.liquid.parser
        .parseStream(remainTokens)
        .on("tag:endpaginate", () => stream.stop())
        .on("template", (template) => this.templates.push(template))
        .on("end", () => {
          throw new Error(`tag ${token.getText()} not closed`);
        });
      stream.start();
    },
    *render(context) {
      context.push({
        paginate: {
          current_page: 1,
          current_offset: 0,
          page_size: this.pageSize,
          pages: 1,
          items: 0,
          parts: [],
          previous: null,
          next: null,
        },
      });
      try {
        return yield this.liquid.renderer.renderTemplates(this.templates, context);
      } finally {
        context.pop();
      }
    },
  });

  liquid.registerTag("section", {
    parse(token) {
      const match = token.args.match(/^\s*['"]([a-zA-Z0-9_-]+)['"]/);
      if (!match) throw new Error("section tag needs a quoted section name");
      this.sectionName = match[1];
    },
    render(context) {
      return renderSection(
        liquid,
        files,
        themeKey,
        this.sectionName,
        context.getAll(),
      );
    },
  });

  liquid.registerTag("sections", {
    parse(token) {
      const match = token.args.match(/^\s*['"]([a-zA-Z0-9_-]+)['"]/);
      if (!match) throw new Error("sections tag needs a quoted group name");
      this.groupName = match[1];
    },
    render(context) {
      const group = files[`sections/${this.groupName}.json`];
      return group
        ? renderJsonTemplate(liquid, files, themeKey, group, context.getAll())
        : "";
    },
  });

  liquid.registerTag("content_for", {
    parse(token) {
      const match = token.args.match(/^\s*(['"])(blocks|block)\1/);
      this.contentType = match?.[2] || "";
      const typeMatch = token.args.match(/\btype\s*:\s*(['"])([a-zA-Z0-9_-]+)\1/);
      this.blockType = typeMatch?.[2] || "";
    },
    render(context) {
      if (this.contentType === "blocks") {
        const scope = context.getAll();
        const blocks = scope.section?.blocks || [];
        return Promise.all(
          blocks.map((block) =>
            renderThemeBlock(liquid, files, block, scope),
          ),
        ).then((rendered) => rendered.join(""));
      }
      if (this.contentType === "block") {
        const scope = context.getAll();
        const block = scope.block || {
          type: this.blockType,
          settings: {},
        };
        return renderThemeBlock(liquid, files, block, scope);
      }
      return "";
    },
  });

  return liquid;
}

async function renderSection(
  liquid,
  files,
  themeKey,
  name,
  scope,
  suppliedSettings,
  sectionId = name,
) {
  const source = files[`sections/${name}.liquid`];
  if (!source) return "";
  const depth = Number(scope.__sectionDepth || 0);
  if (depth >= 10) throw new Error("Theme sections exceeded the nesting limit");

  const sectionSettings =
    scope.__sectionSettings?.[name] ||
    scope.__sectionSettings?.[name.replace(/-[^-]+$/, "")] ||
    {};
  const schemaMatch = source.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/);
  const schema = schemaMatch ? parseJson(schemaMatch[1], {}) : {};
  const settings = hydrateSettings(
    { ...sectionDefaults(source), ...sectionSettings, ...suppliedSettings },
    schema.settings || [],
  );
  for (const [key, value] of Object.entries(settings)) {
    if (typeof value === "string" && scope.collections?.[value]) {
      settings[key] = scope.collections[value];
    }
  }

  const renderedHtml = await liquid.parseAndRender(removeSectionSchema(source), {
    ...scope,
    __sectionDepth: depth + 1,
    section: {
      id: sectionId,
      type: name,
      settings,
      blocks: scope.__sectionBlocks?.[name] || [],
      block_order: scope.__sectionBlockOrder?.[name] || [],
    },
  });
  const html = String(name).toLowerCase().includes("header")
    ? appendCustomNavigation(renderedHtml, settings.custom_menu_items)
    : renderedHtml;
  return `<div id="shopify-section-${escapeAttribute(sectionId)}" class="shopify-section section-${name}">${html}</div>`;
}

function templateNames(pathname) {
  if (/^\/products\/[^/]+/.test(pathname)) return ["product"];
  if (/^\/collections\/[^/]+/.test(pathname)) return ["collection"];
  if (pathname === "/collections") return ["list-collections"];
  if (/^\/blogs\/[^/]+\/[^/]+/.test(pathname)) return ["article"];
  if (pathname === "/blogs" || /^\/blogs\/[^/]+/.test(pathname)) return ["blog"];
  if (/^\/pages\/[^/]+/.test(pathname)) return ["page"];
  return ["index"];
}

function findTemplatePath(files, templateName) {
  const exact = [`templates/${templateName}.json`, `templates/${templateName}.liquid`]
    .find((candidate) => files[candidate]);
  if (exact) return exact;

  const variants = Object.keys(files)
    .filter((filePath) =>
      new RegExp(`^templates/${templateName}\\.[^/]+\\.(json|liquid)$`).test(filePath),
    )
    .sort((left, right) => {
      const leftDefault = /\.default\.(json|liquid)$/.test(left);
      const rightDefault = /\.default\.(json|liquid)$/.test(right);
      if (leftDefault !== rightDefault) return leftDefault ? -1 : 1;
      return left.endsWith(".json") === right.endsWith(".json")
        ? left.localeCompare(right)
        : left.endsWith(".json")
          ? -1
          : 1;
    });
  return variants[0];
}

async function loadStoreData(pathname, storeId) {
  const [records, collectionRecords, definitions] = await Promise.all([
    Product.find({ storeId, status: "Active" })
      .sort({ createdAt: -1 })
      .limit(40)
      .lean(),
    Collection.find({ storeId, status: "Active" })
      .sort({ createdAt: -1 })
      .limit(40)
      .lean(),
    MetaField.find({ storeId }).lean(),
  ]);
  const fields = storefrontFields(definitions);
  const products = records.map((record) => ({
    ...formatProduct(record),
    metafields: {
      ...Object.fromEntries(
        fields
          .filter((field) =>
            Object.prototype.hasOwnProperty.call(record.metafields || {}, field.key),
          )
          .map((field) => [
            field.key,
            sanitizeMetafieldValue(record.metafields[field.key]),
          ]),
      ),
      custom: Object.fromEntries(
        fields
          .filter((field) => Object.prototype.hasOwnProperty.call(record.metafields || {}, field.key))
          .map((field) => [
            field.key,
            { value: sanitizeMetafieldValue(record.metafields[field.key]) },
          ]),
      ),
    },
    metafieldFields: fields,
  }));
  const productMap = new Map(products.map((product) => [product.id, product]));
  const collections = collectionRecords.map((collection) =>
    formatCollection(collection, productMap),
  );
  const collectionMap = Object.fromEntries(
    collections.flatMap((collection) => [
      [collection.handle, collection],
      [collection.id, collection],
    ]),
  );
  collectionMap.all = {
    handle: "all",
    title: "All products",
    url: "/collections/all",
    products,
    products_count: products.length,
  };

  const scope = {
    shop: {
      name: process.env.STORE_NAME || "Online Store",
      url: "/",
      currency: "PKR",
    },
    request: { locale: { iso_code: "en" }, path: pathname },
    routes: {
      root_url: "/",
      all_products_collection_url: "/collections/all",
      cart_url: "/cart",
      account_login_url: "/account/login",
    },
    products: { featured: products, all: products },
    collections: collectionMap,
    blogs: {},
    cart: { item_count: 0, total_price: 0, items: [] },
    page_title: process.env.STORE_NAME || "Online Store",
    page_description: "",
  };

  const productMatch = pathname.match(/^\/products\/([^/]+)/);
  if (productMatch) {
    scope.product =
      productMap.get(productMatch[1]) ||
      products.find((product) => product.handle === productMatch[1]) ||
      null;
  }
  const collectionMatch = pathname.match(/^\/collections\/([^/]+)/);
  if (collectionMatch) {
    scope.collection = collectionMap[collectionMatch[1]] || collectionMap.all;
  }
  return scope;
}

async function renderJsonTemplate(liquid, files, themeKey, source, scope) {
  const template = parseJson(source, null);
  if (!template || !template.sections) {
    throw new HttpError(422, "Theme JSON template is invalid");
  }
  const settings = template.sections;
  const order = Array.isArray(template.order) ? template.order : Object.keys(settings);
  const sectionHtml = [];
  for (const sectionId of order) {
    const section = settings[sectionId];
    if (!section || section.disabled || !section.type) continue;
    const blockOrder = Array.isArray(section.block_order)
      ? section.block_order
      : Object.keys(section.blocks || {});
    const blocks = blockOrder
      .map((blockId) =>
        section.blocks?.[blockId]
          ? { ...section.blocks[blockId], id: blockId }
          : null,
      )
      .filter(Boolean);
    sectionHtml.push(
      await renderSection(
        liquid,
        files,
        themeKey,
        section.type,
        {
          ...scope,
          __sectionDepth: 0,
          __sectionSettings: { [section.type]: section.settings || {} },
          __sectionBlocks: { [section.type]: blocks },
          __sectionBlockOrder: { [section.type]: blockOrder },
        },
        section.settings || {},
        sectionId,
      ),
    );
  }
  return sectionHtml.join("\n");
}

async function renderThemePage(
  themeId,
  pathname = "/",
  fileOverrides = {},
  storeHandle,
) {
  const theme = await Theme.findById(themeId).lean();
  if (!theme) throw new HttpError(404, "Theme not found");
  const themeFiles = await ThemeFile.find({ theme: themeId, encoding: { $ne: "base64" } })
    .select("path content")
    .lean();
  const files = Object.fromEntries(
    themeFiles.map((file) => [
      file.path,
      preprocessLiquidSource(file.content),
    ]),
  );
  for (const [filePath, content] of Object.entries(fileOverrides)) {
    files[filePath] = preprocessLiquidSource(content);
  }
  const themeKey = theme.status === "published" ? "live" : String(theme._id);
  const engine = createEngine(files, themeKey, storeHandle);
  const settingsData = parseJson(files["config/settings_data.json"] || "{}", {});
  const currentSettings =
    typeof settingsData.current === "string"
      ? settingsData.presets?.[settingsData.current]
      : settingsData.current;
  const themeSchema = parseJson(files["config/settings_schema.json"] || "[]", []);
  const themeSettings = hydrateSettings(
    currentSettings?.settings || currentSettings || {},
    themeSchema.flatMap((group) => group.settings || []),
  );
  const sectionSettings = {};
  const configuredSections = currentSettings?.sections || {};
  for (const [id, section] of Object.entries(configuredSections)) {
    if (section.settings) {
      sectionSettings[id] = section.settings;
      if (section.type) sectionSettings[section.type] = section.settings;
    }
  }
  const scope = {
    ...(await loadStoreData(pathname, theme.storeId)),
    settings: themeSettings,
    __sectionSettings: sectionSettings,
  };

  let templatePath;
  for (const templateName of templateNames(pathname)) {
    templatePath = findTemplatePath(files, templateName);
    if (templatePath) break;
  }
  if (!templatePath) throw new HttpError(404, "This theme has no template for the requested page");

  const templateHtml = templatePath.endsWith(".json")
    ? await renderJsonTemplate(
        engine,
        files,
        themeKey,
        files[templatePath],
        scope,
      )
    : await engine.parseAndRender(files[templatePath], scope);
  const productHtml = scope.product
    ? `${templateHtml}${renderProductMetafields(scope.product)}`
    : templateHtml;
  const layout = files["layout/theme.liquid"];
  if (!layout) return removeInvalidPreloadLinks(productHtml);
  const html = await engine.parseAndRender(layout, {
    ...scope,
    content_for_layout: productHtml,
    content_for_header:
      "<script>window.Shopify=window.Shopify||{};window.Shopify.designMode=true;window.Shopify.routes=window.Shopify.routes||{root:'/'};</script>",
  });
  return removeInvalidPreloadLinks(html);
}

module.exports = { renderThemePage };
