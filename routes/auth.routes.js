import express from "express";
import {
  register,
  login,
  getMe,
  createAdmin,
} from "../controllers/auth.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/create-admin", protect, adminOnly, createAdmin);

export default router;
