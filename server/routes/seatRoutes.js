
import express from "express";

import {
  generateSeats,
  getSeats,
  lockSeat
} from "../controllers/seatController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin only - Generate seats
router.post("/generate", protect, adminOnly, generateSeats);

// Public - View seats of a show
router.get("/:showId", getSeats);
// Logged-in User - Lock a seat for 5 minutes
router.post("/lock", protect, lockSeat);

export default router;
