import Category from "../models/Category.model.js";

const slugify = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const cats = await Category.find({ isActive: true });
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/categories/all  (admin - includes inactive)
export const getAllCategories = async (req, res) => {
  try {
    const cats = await Category.find();
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/categories
export const createCategory = async (req, res) => {
  try {
    const { name, icon, description, subCategories } = req.body;
    const slug = slugify(name);
    if (await Category.findOne({ slug }))
      return res.status(400).json({ message: "Category already exists" });
    const subs = (subCategories || []).map((s) => ({
      name: s,
      slug: slugify(s),
    }));
    const cat = await Category.create({
      name,
      slug,
      icon,
      description,
      subCategories: subs,
    });
    res.status(201).json(cat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    const { name, icon, description, subCategories, isActive } = req.body;
    const update = { icon, description, isActive };
    if (name) {
      update.name = name;
      update.slug = slugify(name);
    }
    if (subCategories)
      update.subCategories = subCategories.map((s) =>
        typeof s === "string" ? { name: s, slug: slugify(s) } : s,
      );
    const cat = await Category.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!cat) return res.status(404).json({ message: "Category not found" });
    res.json(cat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
