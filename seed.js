import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.model.js";
import Category from "./models/Category.model.js";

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

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Create admin
    const existing = await User.findOne({ email: "admin@stopandshop.co.za" });
    if (!existing) {
      await User.create({
        name: "Admin",
        email: "admin@stopandshop.co.za",
        password: "Admin@1234",
        role: "admin",
      });
      console.log("Admin created: admin@stopandshop.co.za / Admin@1234");
    } else {
      console.log("Admin already exists");
    }

    // Seed categories
    for (const cat of categories) {
      const exists = await Category.findOne({ slug: cat.slug });
      if (!exists) {
        await Category.create(cat);
        console.log(`Category created: ${cat.name}`);
      }
    }

    console.log("Seed complete");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
