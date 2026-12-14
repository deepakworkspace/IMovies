
import express from "express";

import {
  addShow,
  getShows,
  updateShow,
  deleteShow
} from "../controllers/showController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public - View all shows
router.get("/", getShows);

// Admin only - Add show
router.post("/", protect, adminOnly, addShow);

// Admin only - Update show
router.put("/:id", protect, adminOnly, updateShow);

// Admin only - Delete show
router.delete("/:id", protect, adminOnly, deleteShow);

export default router;
