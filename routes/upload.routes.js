import express from "express";
import upload from "../middleware/upload.middleware.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

// POST /api/upload/product-images
router.post(
  "/product-images",
  protect,
  adminOnly,
  upload.array("images", 5),
  (req, res) => {
    if (!req.files?.length)
      return res.status(400).json({ message: "No files uploaded" });
    const urls = req.files.map((f) => `/uploads/products/${f.filename}`);
    res.json({ urls });
  },
);

export default router;
