
import Theatre from "../models/Theatre.js";

// Add Theatre (Admin)
export const addTheatre = async (req, res) => {
  try {
    const theatre = await Theatre.create(req.body);

    res.status(201).json({
      success: true,
      message: "Theatre added successfully",
      theatre
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Theatres
export const getTheatres = async (req, res) => {
  try {
    const theatres = await Theatre.find();

    res.status(200).json({
      success: true,
      count: theatres.length,
      theatres
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Theatre (Admin)
export const updateTheatre = async (req, res) => {
  try {
    const theatre = await Theatre.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!theatre) {
      return res.status(404).json({
        success: false,
        message: "Theatre not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Theatre updated successfully",
      theatre
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Theatre (Admin)
export const deleteTheatre = async (req, res) => {
  try {
    const theatre = await Theatre.findByIdAndDelete(req.params.id);

    if (!theatre) {
      return res.status(404).json({
        success: false,
        message: "Theatre not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Theatre deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
