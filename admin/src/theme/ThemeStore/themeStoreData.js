/* =========================================================
   DATA (JSON) — sab content yahin se aata hai
   ========================================================= */
export const CONFIG = {
  admin: { title: "Online Store", previewLabel: "Preview store" },
  store: {
    announcement: "Welcome to our store",
    brand: "Google Pixel",
    nav: [
      { label: "Home", href: "#", active: true },
      { label: "Catalog", href: "#" },
      { label: "Contact", href: "#" },
    ],
    currency: "USD",
    hero: {
      heading: "Browse our latest products",
      button: { label: "Shop all", href: "#" },
    },
    footer: {
      domain: "google-pixel-7d0mrfuw.myshopify.com",
      theme: "Horizon",
      added: "Added: Sep 18 at 3:53 am",
      editLabel: "Edit theme",
    },
  },
};

export const THEMES = {
  draftTitle: "Draft themes",
  drafts: [
    {
      name: "debut-vintage-theme",
      added: "Added: Sep 18 at 3:53 am",
      style: "light",
    },
    {
      name: "test-data",
      added: "Added: Sep 18 at 3:53 am",
      style: "dark",
    },
  ],
  discoverTitle: "Discover themes",
  ai: {
    title: "Design your store in seconds",
    text: "Describe your business to create unique themes with personalized content",
    placeholder: "e.g. modern handmade jewelry",
    button: "Generate themes",
  },
  gallery: [
    {
      name: "Horizon",
      by: "Shopify",
      previewImage: "/themes/horizon-preview.jpg",
      hero: "#3b4a5a",
      heroText: "New arrivals",
      serif: false,
      cols: 4,
      tiles: [
        "#c9b8b0",
        "#2b2b2b",
        "#c9cfa8",
        "#2f4a7a",
        "#9aa39a",
        "#b6c94a",
        "#6b4a3a",
        "#5d6b3a",
      ],
    },
    {
      name: "Tinker",
      by: "Shopify",
      previewImage: "/themes/tinker-preview.jpg",
      hero: "#8a6a52",
      heroText: "Our Newest Arrivals",
      serif: true,
      cols: 4,
      tiles: [
        "#e9a23b",
        "#d9c38a",
        "#2b2b2b",
        "#4f5d3a",
        "#7a6a2a",
        "#d8dfe0",
        "#2b2b2b",
        "#cfc7bb",
      ],
    },
    {
      name: "Dwell",
      by: "Shopify",
      previewImage: "/themes/dwell-preview.jpg",
      hero: "#b59a86",
      heroText: "The Winter Collection",
      serif: true,
      cols: 5,
      tiles: ["#e8e2d8", "#d8cfc0", "#4a3328", "#e4dccd", "#cbbfae"],
    },
    {
      name: "Savor",
      by: "Shopify",
      hero: "#b3202a",
      heroText: "SAVOR EVERY. LAST. BITE.",
      serif: false,
      cols: 3,
      previewImage: "/themes/savor-preview.jpg",
      tiles: [
        "#c4272f",
        "#e3b94a",
        "#f1ede6",
        "#a31f26",
        "#3a1a18",
        "#c4272f",
      ],
    },
    {
      name: "Atelier",
      by: "Shopify",
      hero: "#7a5a3a",
      heroText: "The Elements of Style",
      serif: true,
      cols: 2,
      previewImage: "/themes/atelier-preview.jpg",
      tiles: ["#e9e2d6", "#f3efe8", "#2f2f2f", "#d9cdbb"],
    },
  ],
  explore: {
    title: "Explore more themes",
    text: "Browse professionally designed free and paid themes",
    button: "Visit Theme Store",
  },
};

export const FOOTER = {
  learn: { text: "Learn more about", linkLabel: "themes", href: "#" },
  sidekick: { placeholder: "Work with Sidekick" },
};
