
import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    genre: {
      type: [String],
      required: true
    },

    language: {
      type: String,
      required: true
    },

    duration: {
      type: Number,
      required: true
    },

    releaseDate: {
      type: Date
    },

    posterUrl: {
      type: String
    },

    director: {
      type: String
    },

    cast: {
      type: [String],
      default: []
    },

    status: {
      type: String,
      enum: ["upcoming", "now_showing", "ended"],
      default: "upcoming"
    }
  },
  {
    timestamps: true
  }
);

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;
