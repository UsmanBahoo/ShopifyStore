const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const Theme = require("../model/Theme");
const ThemeFile = require("../model/ThemeFile");
const Product = require("../model/Product");
const Collection = require("../model/Collection");
const MetaField = require("../model/MetaField");
const { renderThemePage } = require("../services/themeRenderService");

const originalMethods = new Map();

function replaceMethod(model, method, replacement) {
  const key = `${model.modelName}.${method}`;
  if (!originalMethods.has(key)) {
    originalMethods.set(key, { model, method, original: model[method] });
  }
  model[method] = replacement;
}

function queryResult(value) {
  return {
    select() {
      return this;
    },
    sort() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => value,
  };
}

function mockTheme(files, products = [], definitions = []) {
  replaceMethod(Theme, "findById", () =>
    queryResult({ _id: "theme-id", status: "draft" }),
  );
  replaceMethod(ThemeFile, "find", () =>
    queryResult(
      Object.entries(files).map(([path, content]) => ({ path, content })),
    ),
  );
  replaceMethod(Product, "find", () => queryResult(products));
  replaceMethod(Collection, "find", () => queryResult([]));
  replaceMethod(MetaField, "find", () => queryResult(definitions));
}

async function collectThemeFiles(directory, relativeDirectory = "") {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = {};
  for (const entry of entries) {
    const relativePath = relativeDirectory
      ? `${relativeDirectory}/${entry.name}`
      : entry.name;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      Object.assign(
        files,
        await collectThemeFiles(fullPath, relativePath),
      );
    } else {
      files[relativePath] = await fs.readFile(fullPath, "utf8");
    }
  }
  return files;
}

afterEach(() => {
  for (const { model, method, original } of originalMethods.values()) {
    model[method] = original;
  }
  originalMethods.clear();
});

test("renders Shopify dynamic section blocks in their configured order", async () => {
  mockTheme({
    "layout/theme.liquid": "<main>{{ content_for_layout }}</main>",
    "templates/index.json": JSON.stringify({
      sections: {
        main: {
          type: "main",
          blocks: {
            second: { type: "heading", settings: { text: "Second" } },
            first: { type: "heading", settings: { text: "First" } },
          },
          block_order: ["first", "second"],
        },
      },
      order: ["main"],
    }),
    "sections/main.liquid":
      "<section>{% content_for 'blocks' %}</section>{% schema %}{}{% endschema %}",
    "blocks/heading.liquid":
      '<h2 {{ block.shopify_attributes }}>{{ block.settings.text }}</h2>',
  });

  const html = await renderThemePage("theme-id");
  assert.ok(html.indexOf(">First</h2>") < html.indexOf(">Second</h2>"));
  assert.match(html, /data-shopify-editor-block="first"/);
});

test("renders alternate Shopify templates when the base template is absent", async () => {
  mockTheme({
    "layout/theme.liquid": "<main>{{ content_for_layout }}</main>",
    "templates/product.quick-view.json": JSON.stringify({
      sections: { product: { type: "product-detail" } },
      order: ["product"],
    }),
    "sections/product-detail.liquid":
      "<h1>Alternate product template</h1>{% schema %}{}{% endschema %}",
  });

  const html = await renderThemePage("theme-id", "/products/example");
  assert.match(html, /Alternate product template/);
});

test("renders storefront-enabled product metafields on published product pages", async () => {
  const product = {
    _id: "product-id",
    title: "Test product",
    status: "Active",
    metafields: {
      fabric: "<p>Organic <strong>cotton</strong></p><script>alert(1)</script>",
      internal_note: "Not for storefront",
    },
  };
  const definitions = [
    {
      _id: "public-definition",
      options: { storefrontApi: true },
      fields: [{ key: "fabric", label: "Fabric", type: "Single line text" }],
    },
    {
      _id: "private-definition",
      options: { storefrontApi: false },
      fields: [{ key: "internal_note", label: "Internal note", type: "Multi-line text" }],
    },
  ];
  mockTheme({
    "layout/theme.liquid": "<main>{{ content_for_layout }}</main>",
    "templates/product.liquid": '<h1>{{ product.title }}</h1><div class="from-liquid">{{ product.metafields.custom.fabric.value }}</div><p>{{ product.metafields.internal_note }}</p>',
  }, [product], definitions);

  const html = await renderThemePage("theme-id", "/products/product-id");
  assert.match(html, /<h1>Test product<\/h1>/);
  assert.match(html, /Product details/);
  assert.match(html, /<dt>Fabric<\/dt><dd><p>Organic <strong>cotton<\/strong><\/p><\/dd>/);
  assert.doesNotMatch(html, /Not for storefront|Internal note|<script|onerror|alert\(1\)/);
  assert.match(html, /<div class="from-liquid"><p>Organic <strong>cotton<\/strong><\/p><\/div>/);
});

test("renders the complete bundled Horizon homepage", async () => {
  const files = await collectThemeFiles(
    path.join(__dirname, "..", "themes", "horizon"),
  );
  mockTheme(files);

  const html = await renderThemePage("theme-id");
  assert.match(html, /horizon-header__brand" href="\/">Horizon</);
  assert.match(html, /New arrivals/);
  assert.match(html, /Shop now/);
  assert.match(html, /Featured products/);
  assert.match(html, /Michael Shaggy Wool Cardigan/);
  assert.match(html, /Mole Yarn Stripe Skipper Knit/);
  assert.match(html, /Join the club/);
  assert.match(html, /Powered by Shopify/);

});

test("renders the complete bundled Tinker homepage", async () => {
  const files = await collectThemeFiles(
    path.join(__dirname, "..", "themes", "tinker"),
  );
  mockTheme(files);

  const html = await renderThemePage("theme-id");
  assert.match(html, /Uplevel your office with new decor/);
  assert.match(html, /Our Newest Arrivals/);
  assert.match(html, /Make Your Workspace Yours/);
  assert.match(html, /Productivity Essentials/);
  assert.match(html, /Shop by Collection/);
  assert.match(html, /Join our Newsletter/);
  assert.match(html, /Stay Connected/);
});

test("renders the complete bundled Dwell homepage", async () => {
  const files = await collectThemeFiles(
    path.join(__dirname, "..", "themes", "dwell"),
  );
  mockTheme(files);

  const html = await renderThemePage("theme-id");
  assert.match(html, /SHOP THE BEDROOM EVENT/);
  assert.match(html, /background: #7D5449/i);
  assert.match(html, /The Winter Collection/);
  assert.match(html, /Brushed Cotton Duvet Cover/);
  assert.match(html, /Shop the look/);
  assert.match(html, /QUILTS &amp; COMFORTERS|QUILTS & COMFORTERS/);
  assert.match(html, /The Ultimate Set/);
  assert.match(html, /NEWSLETTER/);
});

test("renders the complete bundled Savor homepage", async () => {
  const files = await collectThemeFiles(
    path.join(__dirname, "..", "themes", "savor"),
  );
  mockTheme(files);

  const html = await renderThemePage("theme-id");
  assert.match(html, /SAVOR EVERY\. LAST\. BITE\./);
  assert.match(html, /savor-header/);
  assert.match(html, /Sweet Pineapple/);
  assert.match(html, /Roasted Garlic/);
  assert.match(html, /9\.99 CAD/);
  assert.match(html, /A family tradition of bold, fresh flavor/);
  assert.match(html, /We send tasty emails/);
});

test("renders added header links in their configured order", async () => {
  const files = await collectThemeFiles(
    path.join(__dirname, "..", "themes", "savor"),
  );
  const headerGroup = JSON.parse(files["sections/header-group.json"]);
  const header = headerGroup.sections.header;
  header.blocks.face = {
    type: "menu_link",
    settings: { label: "Face", url: "/collections/face" },
  };
  header.blocks.eyes = {
    type: "menu_link",
    settings: { label: "Eyes", url: "/collections/eyes" },
  };
  header.block_order = [...header.block_order, "face", "eyes"];
  files["sections/header-group.json"] = JSON.stringify(headerGroup);
  mockTheme(files);

  const html = await renderThemePage("theme-id");
  const faceIndex = html.indexOf('<a href="/collections/face">Face</a>');
  const eyesIndex = html.indexOf('<a href="/collections/eyes">Eyes</a>');
  assert.notEqual(faceIndex, -1);
  assert.notEqual(eyesIndex, -1);
  assert.ok(faceIndex < eyesIndex);
});

test("adds custom links to legacy headers and removes blank menu entries", async () => {
  mockTheme({
    "layout/theme.liquid": "<main>{% sections 'header-group' %}</main>",
    "templates/index.json": JSON.stringify({ sections: {}, order: [] }),
    "sections/header-group.json": JSON.stringify({
      sections: {
        header: {
          type: "header",
          settings: {
            menu_one: "Shop",
            menu_two: "",
            custom_menu_items: [
              { label: "Face", url: "/collections/face" },
              { label: "Eyes", url: "javascript:alert(1)" },
            ],
          },
        },
      },
      order: ["header"],
    }),
    "sections/header.liquid": `
      <header><nav aria-label="Main menu">
        <a href="/collections/all">{{ section.settings.menu_one }}</a>
        <a href="/blogs">{{ section.settings.menu_two }}</a>
      </nav></header>
      {% schema %}
      {"name":"Header","settings":[
        {"type":"text","id":"menu_one","default":"Shop"},
        {"type":"text","id":"menu_two","default":"Blog"}
      ]}
      {% endschema %}
    `,
  });

  const html = await renderThemePage("theme-id");
  assert.match(html, /href="\/collections\/all">Shop<\/a>/);
  assert.match(html, /href="\/collections\/face">Face<\/a>/);
  assert.match(html, /href="#">Eyes<\/a>/);
  assert.doesNotMatch(html, /href="\/blogs"><\/a>/);
});

test("renders the complete bundled Atelier homepage", async () => {
  const files = await collectThemeFiles(
    path.join(__dirname, "..", "themes", "atelier"),
  );
  mockTheme(files);

  const html = await renderThemePage("theme-id");
  assert.match(html, /The Elements of Style/);
  assert.match(html, /atelier-header/);
  assert.match(html, /Shoulder Bags/);
  assert.match(html, /MINI ISLA - SUEDE CARAMEL/);
  assert.match(html, /New this season/);
  assert.match(html, /MINI PANDORA/);
  assert.match(html, /A size for every occasion/);
  assert.match(html, /Sign up for our newsletter/);
});
