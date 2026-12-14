import { getIO } from "../utils/socket.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import Seat from "../models/Seat.js";

// Create Booking
export const createBooking = async (req, res) => {
  try {
    const { showId, seatIds } = req.body;

    if (!showId || !Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Show ID and seat IDs are required"
      });
    }

    if (new Set(seatIds).size !== seatIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate seats are not allowed"
      });
    }

    const show = await Show.findById(showId);

    if (!show) {
      return res.status(404).json({
        success: false,
        message: "Show not found"
      });
    }

    // Verify that all selected seats are locked by this user
    const lockedSeats = await Seat.find({
      _id: { $in: seatIds },
      show: showId,
      status: "locked",
      lockedBy: req.user.id,
      lockedUntil: { $gt: new Date() }
    });

    if (lockedSeats.length !== seatIds.length) {
      return res.status(409).json({
        success: false,
        message: "Some seats are unavailable or their lock has expired"
      });
    }

    const totalAmount = show.ticketPrice * seatIds.length;

    const booking = await Booking.create({
      user: req.user.id,
      show: showId,
      seats: seatIds,
      totalAmount,
      bookingStatus: "pending",
      paymentStatus: "pending"
    });

    res.status(201).json({
      success: true,
      message: "Booking created. Complete payment to confirm.",
      booking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const processPayment = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.user.id,
      bookingStatus: "pending",
      paymentStatus: "pending"
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Pending booking not found"
      });
    }

    const now = new Date();

    const lockedSeats = await Seat.find({
      _id: { $in: booking.seats },
      show: booking.show,
      status: "locked",
      lockedBy: req.user.id,
      lockedUntil: { $gt: now }
    });

    if (lockedSeats.length !== booking.seats.length) {
      return res.status(409).json({
        success: false,
        message: "Seat lock expired. Please book again."
      });
    }

    const updatedSeats = await Seat.updateMany(
      {
        _id: { $in: booking.seats },
        status: "locked",
        lockedBy: req.user.id,
        lockedUntil: { $gt: now }
      },
      {
        $set: {
          status: "booked",
          lockedBy: null,
          lockedUntil: null
        }
      }
    );

    if (updatedSeats.modifiedCount !== booking.seats.length) {
      return res.status(409).json({
        success: false,
        message: "Payment could not be completed. Please try again."
      });
    }

    booking.bookingStatus = "confirmed";
    booking.paymentStatus = "success";

    await booking.save();
    const io = getIO();

io.to(booking.show.toString()).emit("seat-updated", {
  seatIds: booking.seats,
  status: "booked"
});

    res.status(200).json({
      success: true,
      message: "Payment successful! Booking confirmed.",
      booking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id
    })
      .populate("show", "showDate startTime endTime ticketPrice")
      .populate({
        path: "show",
        populate: [
          { path: "movie", select: "title language posterUrl" },
          { path: "theatre", select: "name city location" }
        ]
      })
      .populate("seats", "seatNumber row seatType");

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      user: req.user.id,
      bookingStatus: "confirmed"
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Confirmed booking not found"
      });
    }

    await Seat.updateMany(
      {
        _id: { $in: booking.seats },
        show: booking.show,
        status: "booked"
      },
      {
        $set: {
          status: "available",
          lockedBy: null,
          lockedUntil: null
        }
      }
    );

    booking.bookingStatus = "cancelled";
    booking.paymentStatus = "refunded";

    await booking.save();
    const io = getIO();

io.to(booking.show.toString()).emit("seat-updated", {
  seatIds: booking.seats,
  status: "available"
});

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully. Simulated refund recorded.",
      booking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
