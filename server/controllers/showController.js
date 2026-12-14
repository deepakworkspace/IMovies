
import Show from "../models/Show.js";
import Seat from "../models/Seat.js";

// Add Show (Admin)
export const addShow = async (req, res) => {
  try {
    // Create new show
    const show = await Show.create(req.body);

    // Automatically generate seats for this show
    const seats = [];
    const seatsPerRow = 10;

    for (let i = 0; i < show.totalSeats; i++) {
      const rowIndex = Math.floor(i / seatsPerRow);
      const seatNumber = (i % seatsPerRow) + 1;
      const row = String.fromCharCode(65 + rowIndex);

      seats.push({
        show: show._id,
        row,
        seatNumber: `${row}${seatNumber}`,
        seatType: "regular",
        status: "available"
      });
    }

    // Save all seats in database
    await Seat.insertMany(seats);

    res.status(201).json({
      success: true,
      message: "Show and seats added successfully",
      show,
      seatsGenerated: seats.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Shows
export const getShows = async (req, res) => {
  try {
    const shows = await Show.find()
      .populate("movie", "title language duration")
      .populate("theatre", "name city location");

    res.status(200).json({
      success: true,
      count: shows.length,
      shows
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Show (Admin)
export const updateShow = async (req, res) => {
  try {
    const show = await Show.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!show) {
      return res.status(404).json({
        success: false,
        message: "Show not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Show updated successfully",
      show
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Show (Admin)
export const deleteShow = async (req, res) => {
  try {
    const show = await Show.findByIdAndDelete(req.params.id);

    if (!show) {
      return res.status(404).json({
        success: false,
        message: "Show not found"
      });
    }

    // Delete seats associated with this show
    await Seat.deleteMany({ show: req.params.id });

    res.status(200).json({
      success: true,
      message: "Show and associated seats deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
