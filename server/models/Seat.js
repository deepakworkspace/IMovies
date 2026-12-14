
import mongoose from "mongoose";

const seatSchema = new mongoose.Schema(
  {
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Show",
      required: true
    },
    seatNumber: {
      type: String,
      required: true
    },
    row: {
      type: String,
      required: true
    },
    seatType: {
      type: String,
      enum: ["regular", "premium", "recliner"],
      default: "regular"
    },
    status: {
      type: String,
      enum: ["available", "locked", "booked"],
      default: "available"
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    lockedUntil: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent duplicate seat numbers for the same show
seatSchema.index(
  { show: 1, seatNumber: 1 },
  { unique: true }
);

const Seat = mongoose.model("Seat", seatSchema);

export default Seat;
