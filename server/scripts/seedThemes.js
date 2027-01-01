require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const ThemeListing = require("../model/ThemeListing");

const listings = [
  {
    name: "Horizon",
    slug: "horizon",
    heroColor: "#3b4a5a",
    heroText: "New arrivals",
    cols: 4,
    tiles: ["#c9b8b0", "#2b2b2b", "#c9cfa8", "#2f4a7a", "#9aa39a", "#b6c94a", "#6b4a3a", "#5d6b3a"],
    isFeatured: true,
    previewImage: "/themes/horizon-preview.jpg",
  },
  {
    name: "Tinker",
    slug: "tinker",
    heroColor: "#8a6a52",
    heroText: "Our Newest Arrivals",
    serif: true,
    cols: 4,
    tiles: ["#e9a23b", "#d9c38a", "#2b2b2b", "#4f5d3a", "#7a6a2a", "#d8dfe0", "#2b2b2b", "#cfc7bb"],
    previewImage: "/themes/tinker-preview.jpg",
  },
  {
    name: "Dwell",
    slug: "dwell",
    heroColor: "#b59a86",
    heroText: "The Winter Collection",
    serif: true,
    cols: 5,
    tiles: ["#e8e2d8", "#d8cfc0", "#4a3328", "#e4dccd", "#cbbfae"],
    previewImage: "/themes/dwell-preview.jpg",
  },
  {
    name: "Savor",
    slug: "savor",
    heroColor: "#b3202a",
    heroText: "SAVOR EVERY. LAST. BITE.",
    cols: 3,
    tiles: ["#c4272f", "#e3b94a", "#f1ede6", "#a31f26", "#3a1a18", "#c4272f"],
    previewImage: "/themes/savor-preview.jpg",
  },
  {
    name: "Atelier",
    slug: "atelier",
    heroColor: "#7a5a3a",
    heroText: "The Elements of Style",
    serif: true,
    cols: 2,
    tiles: ["#e9e2d6", "#f3efe8", "#2f2f2f", "#d9cdbb"],
    previewImage: "/themes/atelier-preview.jpg",
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to seed theme listings");
  }
  await mongoose.connect(process.env.MONGO_URI);
  await ThemeListing.bulkWrite(
    listings.map(({ previewImage, ...listing }) => ({
      updateOne: {
        filter: { slug: listing.slug },
        // previewImage is refreshed on every seed so existing listings pick up the new card picture
        update: previewImage
          ? { $setOnInsert: listing, $set: { previewImage } }
          : { $setOnInsert: listing },
        upsert: true,
      },
    }))
  );
  console.log(`Seeded ${listings.length} theme gallery listings`);
}

seed()
  .catch((error) => {
    console.error("Theme seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
