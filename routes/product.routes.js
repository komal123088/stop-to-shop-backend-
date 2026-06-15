import express from "express";
import {
  getProducts,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats,
} from "../controllers/product.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/all", protect, adminOnly, getAllProducts);
router.get("/stats", protect, adminOnly, getProductStats);
router.get("/:id", getProductById);
router.post("/", protect, adminOnly, upload.array("images", 5), createProduct);
router.put(
  "/:id",
  protect,
  adminOnly,
  upload.array("images", 5),
  updateProduct,
);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
