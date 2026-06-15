import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.model.js";
import Category from "./models/Category.model.js";
import Product from "./models/Product.model.js";

dotenv.config();

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    icon: "bi-tv",
    description: "TVs, speakers, amplifiers, microwaves and cameras",
    subCategories: [
      { name: "TVs", slug: "tvs" },
      { name: "Speakers", slug: "speakers" },
      { name: "Amplifiers", slug: "amplifiers" },
      { name: "Microwaves", slug: "microwaves" },
      { name: "Cameras", slug: "cameras" },
    ],
  },
  {
    name: "Guns",
    slug: "guns",
    icon: "bi-crosshair",
    description: "Licensed firearms and accessories",
    subCategories: [
      { name: "Pistols", slug: "pistols" },
      { name: "Rifles", slug: "rifles" },
      { name: "Shotguns", slug: "shotguns" },
      { name: "Accessories", slug: "accessories" },
    ],
  },
  {
    name: "Cell Phones",
    slug: "cell-phones",
    icon: "bi-phone",
    description: "Brand new phones, accessories, chargers and adaptors",
    subCategories: [
      { name: "Smartphones", slug: "smartphones" },
      { name: "Screen Protectors", slug: "screen-protectors" },
      { name: "Cases & Pouches", slug: "cases-pouches" },
      { name: "Chargers & Cables", slug: "chargers-cables" },
      { name: "Adaptors", slug: "adaptors" },
    ],
  },
  {
    name: "Furniture",
    slug: "furniture",
    icon: "bi-house-door",
    description: "Quality furniture for every room",
    subCategories: [
      { name: "Living Room", slug: "living-room" },
      { name: "Bedroom", slug: "bedroom" },
      { name: "Office", slug: "office" },
      { name: "Outdoor", slug: "outdoor" },
    ],
  },
];

// price = original (strikethrough), salePrice logic = discount %
// We store original as price, calculate discount % from both prices
const calcDiscount = (original, sale) =>
  Math.round(((original - sale) / original) * 100);

const iPhoneColors = ["Black", "White", "Red"];
const hisenseColors = ["Black", "Blue", "Gold"];

const iphones = [
  {
    name: "Apple iPhone 7 256GB",
    brand: "Apple",
    subCategory: "Smartphones",
    price: 3899,
    salePrice: 3699,
    storage: "256GB",
    ram: "3GB",
    colors: iPhoneColors,
  },
  {
    name: "Apple iPhone 7 128GB",
    brand: "Apple",
    subCategory: "Smartphones",
    price: 3899,
    salePrice: 3299,
    storage: "128GB",
    ram: "3GB",
    colors: iPhoneColors,
  },
  {
    name: "Apple iPhone X",
    brand: "Apple",
    subCategory: "Smartphones",
    price: 4299,
    salePrice: 3999,
    storage: "64GB",
    ram: "4GB",
    colors: ["Space Grey", "Silver", "Black"],
  },
  {
    name: "Apple iPhone 11",
    brand: "Apple",
    subCategory: "Smartphones",
    price: 5700,
    salePrice: 5299,
    storage: "64GB",
    ram: "4GB",
    colors: ["Black", "White", "Purple"],
  },
  {
    name: "Apple iPhone 12",
    brand: "Apple",
    subCategory: "Smartphones",
    price: 9500,
    salePrice: 8299,
    storage: "64GB",
    ram: "4GB",
    colors: ["Black", "White", "Blue"],
  },
  {
    name: "Apple iPhone XR",
    brand: "Apple",
    subCategory: "Smartphones",
    price: 4899,
    salePrice: 4399,
    storage: "64GB",
    ram: "3GB",
    colors: ["Black", "White", "Coral"],
  },
];

const hisenseModels = [
  { name: "Hisense E33", price: 900, ram: "2GB", storage: "16GB" },
  { name: "Hisense E33 Lite", price: 700, ram: "2GB", storage: "16GB" },
  { name: "Hisense U61", price: 1000, ram: "4GB", storage: "16GB" },
  { name: "Hisense U464", price: 1000, ram: "4GB", storage: "64GB" },
  { name: "Hisense U5bo Lite", price: 1100, ram: "4GB", storage: "16GB" },
  { name: "Hisense E82 Pro", price: 1300, ram: "4GB", storage: "64GB" },
  { name: "Hisense E50", price: 900, ram: "4GB", storage: "64GB" },
  { name: "Hisense GU40", price: 900, ram: "2GB", storage: "16GB" },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // ── Admin ──────────────────────────────────
    const existing = await User.findOne({ email: "admin@stopandshop.co.za" });
    if (!existing) {
      await User.create({
        name: "Admin",
        email: "admin@stopandshop.co.za",
        password: "Admin@1234",
        role: "admin",
      });
      console.log("✓ Admin created");
    } else {
      console.log("- Admin already exists");
    }

    // ── Categories ────────────────────────────
    const catMap = {};
    for (const cat of categories) {
      let found = await Category.findOne({ slug: cat.slug });
      if (!found) {
        found = await Category.create(cat);
        console.log(`✓ Category: ${cat.name}`);
      } else {
        console.log(`- Category exists: ${cat.name}`);
      }
      catMap[cat.slug] = found._id;
    }

    const cellCatId = catMap["cell-phones"];

    // ── iPhones ───────────────────────────────
    for (const ph of iphones) {
      const exists = await Product.findOne({ name: ph.name });
      if (exists) {
        console.log(`- Product exists: ${ph.name}`);
        continue;
      }

      const discount = calcDiscount(ph.price, ph.salePrice);

      await Product.create({
        name: ph.name,
        description: `${ph.name} — ${ph.storage} Storage, ${ph.ram} RAM. Available in ${ph.colors.join(", ")}. Brand new, unlocked.`,
        brand: ph.brand,
        price: ph.price,
        discount,
        stock: 10,
        category: cellCatId,
        subCategory: ph.subCategory,
        images: [],
        isFeatured: true,
        isActive: true,
        specs: [
          { key: "RAM", value: ph.ram },
          { key: "Storage", value: ph.storage },
          { key: "Colors", value: ph.colors.join(", ") },
          { key: "Network", value: "4G LTE" },
          { key: "OS", value: "iOS" },
          { key: "Condition", value: "Brand New" },
        ],
      });
      console.log(`✓ iPhone: ${ph.name} (${discount}% off)`);
    }

    // ── Hisense ───────────────────────────────
    for (const ph of hisenseModels) {
      const exists = await Product.findOne({ name: ph.name });
      if (exists) {
        console.log(`- Product exists: ${ph.name}`);
        continue;
      }

      await Product.create({
        name: ph.name,
        description: `${ph.name} — ${ph.storage} Storage, ${ph.ram} RAM. Available in ${hisenseColors.join(", ")}. Brand new smartphone.`,
        brand: "Hisense",
        price: ph.price,
        discount: 0,
        stock: 15,
        category: cellCatId,
        subCategory: "Smartphones",
        images: [],
        isFeatured: false,
        isActive: true,
        specs: [
          { key: "RAM", value: ph.ram },
          { key: "Storage", value: ph.storage },
          { key: "Colors", value: hisenseColors.join(", ") },
          { key: "Network", value: "4G LTE" },
          { key: "OS", value: "Android" },
          { key: "Condition", value: "Brand New" },
        ],
      });
      console.log(`✓ Hisense: ${ph.name}`);
    }

    console.log("\n✅ Seed complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
};

seed();
