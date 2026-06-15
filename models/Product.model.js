import mongoose from "mongoose";

const specSchema = new mongoose.Schema(
  {
    key: { type: String },
    value: { type: String },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 }, // percentage
    stock: { type: Number, required: true, default: 0 },
    images: [{ type: String }],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subCategory: { type: String },
    brand: { type: String },
    specs: [specSchema],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

// Auto-generate slug from name
productSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug =
      this.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
  }
  next();
});

// Virtual: discounted price
productSchema.virtual("salePrice").get(function () {
  if (!this.discount) return this.price;
  return +(this.price * (1 - this.discount / 100)).toFixed(2);
});

productSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Product", productSchema);
