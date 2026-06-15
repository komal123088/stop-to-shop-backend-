import Product from "../models/Product.model.js";

// GET /api/products  (public - with filters)

export const getProducts = async (req, res) => {
  try {
    const {
      category,
      subCategory,
      search,
      minPrice,
      maxPrice,
      featured,
      inStock,
      sortBy,
      order,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (subCategory) filter.subCategory = subCategory;
    if (featured) filter.isFeatured = true;
    if (inStock) filter.stock = { $gt: 0 };

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search)
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
      ];

    // Sort
    let sortObj = { createdAt: -1 }; // default newest
    if (sortBy === "price") sortObj = { price: order === "asc" ? 1 : -1 };
    if (sortBy === "name") sortObj = { name: order === "asc" ? 1 : -1 };

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate("category", "name slug icon")
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/products/all  (admin)
export const getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total = await Product.countDocuments();
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const p = await Product.findById(req.params.id).populate(
      "category",
      "name slug subCategories",
    );
    if (!p) return res.status(404).json({ message: "Product not found" });
    res.json(p);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/products  (admin)
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      discount,
      stock,
      category,
      subCategory,
      brand,
      specs,
      isFeatured,
    } = req.body;
    const images =
      req.files?.map((f) => `/uploads/products/${f.filename}`) || [];
    const parsedSpecs =
      typeof specs === "string" ? JSON.parse(specs) : specs || [];
    const product = await Product.create({
      name,
      description,
      price,
      discount,
      stock,
      category,
      subCategory,
      brand,
      specs: parsedSpecs,
      isFeatured,
      images,
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/products/:id  (admin)
export const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (typeof updates.specs === "string")
      updates.specs = JSON.parse(updates.specs);
    if (req.files?.length)
      updates.images = req.files.map((f) => `/uploads/products/${f.filename}`);
    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/products/:id  (admin)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/products/stats  (admin)
export const getProductStats = async (req, res) => {
  try {
    const total = await Product.countDocuments();
    const active = await Product.countDocuments({ isActive: true });
    const outOfStock = await Product.countDocuments({ stock: 0 });
    const featured = await Product.countDocuments({ isFeatured: true });
    res.json({ total, active, outOfStock, featured });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
