
import Seat from "../models/Seat.js";
import Show from "../models/Show.js";
import { getIO } from "../utils/socket.js";

// Generate Seats for a Show (Admin)
export const generateSeats = async (req, res) => {
  try {
    const { showId } = req.body;

    const show = await Show.findById(showId);

    if (!show) {
      return res.status(404).json({
        success: false,
        message: "Show not found"
      });
    }

    const existingSeats = await Seat.countDocuments({
      show: showId
    });

    if (existingSeats > 0) {
      return res.status(409).json({
        success: false,
        message: "Seats already generated for this show"
      });
    }

    const seats = [];

    const seatsPerRow = 10;

    for (let i = 0; i < show.totalSeats; i++) {
      const rowIndex = Math.floor(i / seatsPerRow);
      const seatNumber = (i % seatsPerRow) + 1;

      seats.push({
        show: showId,
        row: String.fromCharCode(65 + rowIndex),
        seatNumber: `${String.fromCharCode(65 + rowIndex)}${seatNumber}`,
        seatType: "regular",
        status: "available"
      });
    }

    await Seat.insertMany(seats);

    res.status(201).json({
      success: true,
      message: "Seats generated successfully",
      count: seats.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Seats for a Show
export const getSeats = async (req, res) => {
  try {
    await Seat.updateMany(
      {
        show: req.params.showId,
        status: "locked",
        lockedUntil: { $lte: new Date() }
      },
      {
        $set: {
          status: "available",
          lockedBy: null,
          lockedUntil: null
        }
      }
    );

    const seats = await Seat.find({
      show: req.params.showId
    }).sort({ row: 1, seatNumber: 1 });

    res.status(200).json({
      success: true,
      count: seats.length,
      seats
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


 // Lock a Seat (Logged-in User)
export const lockSeat = async (req, res) => {
  try {
    const { seatId } = req.body;

    const now = new Date();
    const lockedUntil = new Date(now.getTime() + 5 * 60 * 1000);

    const seat = await Seat.findOneAndUpdate(
      {
        _id: seatId,
        $or: [
          { status: "available" },
          { status: "locked", lockedUntil: { $lte: now } }
        ]
      },
      {
        $set: {
          status: "locked",
          lockedBy: req.user.id,
          lockedUntil
        }
      },
      { new: true }
    );

    if (!seat) {
      return res.status(409).json({
        success: false,
        message: "Seat is already booked or locked by another user"
      });
    }

    const io = getIO();

io.to(seat.show.toString()).emit("seat-updated", {
  seatId: seat._id,
  status: seat.status,
  lockedBy: seat.lockedBy,
  lockedUntil: seat.lockedUntil
});

    res.status(200).json({
      success: true,
      message: "Seat locked for 5 minutes",
      seat
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
