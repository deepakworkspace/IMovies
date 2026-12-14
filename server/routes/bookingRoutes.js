
import express from "express";

import {
  createBooking,
  processPayment,
  getMyBookings,
  cancelBooking
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Logged-in User - Create Booking
router.post("/", protect, createBooking);
// Logged-in User - Process Payment
router.post("/payment", protect, processPayment);
// Logged-in User - View Booking History
router.get("/my-bookings", protect, getMyBookings);
// Logged-in User - Cancel Booking
router.put("/:bookingId/cancel", protect, cancelBooking);

export default router;
