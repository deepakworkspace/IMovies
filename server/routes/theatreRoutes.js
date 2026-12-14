
import express from "express";

import {
  addTheatre,
  getTheatres,
  updateTheatre,
  deleteTheatre
} from "../controllers/theatreController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public - View all theatres
router.get("/", getTheatres);

// Admin only - Add theatre
router.post("/", protect, adminOnly, addTheatre);

// Admin only - Update theatre
router.put("/:id", protect, adminOnly, updateTheatre);

// Admin only - Delete theatre
router.delete("/:id", protect, adminOnly, deleteTheatre);

export default router;
