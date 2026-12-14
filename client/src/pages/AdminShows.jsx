
import { useEffect, useState } from "react";
import axios from "axios";

function AdminShows() {
  const initialForm = {
    movie: "",
    theatre: "",
    screenNumber: "",
    showDate: "",
    startTime: "",
    endTime: "",
    ticketPrice: "",
    totalSeats: ""
  };

  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchData = async () => {
    try {
      const [showsResponse, moviesResponse, theatresResponse] =
        await Promise.all([
          axios.get("http://localhost:5000/api/shows"),
          axios.get("http://localhost:5000/api/movies"),
          axios.get("http://localhost:5000/api/theatres")
        ]);

      setShows(showsResponse.data.shows);
      setMovies(moviesResponse.data.movies);
      setTheatres(theatresResponse.data.theatres);
    } catch (err) {
      setError("Unable to load shows, movies or theatres.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const showData = {
      ...form,
      screenNumber: Number(form.screenNumber),
      ticketPrice: Number(form.ticketPrice),
      totalSeats: Number(form.totalSeats)
    };

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/shows/${editingId}`,
          showData,
          { headers: getHeaders() }
        );

        alert("Show updated successfully!");
      } else {
        await axios.post(
          "http://localhost:5000/api/shows",
          showData,
          { headers: getHeaders() }
        );

        alert("Show added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save show."
      );
    }
  };

  const handleEdit = (show) => {
    setEditingId(show._id);

    setForm({
      movie: show.movie?._id || "",
      theatre: show.theatre?._id || "",
      screenNumber: show.screenNumber || "",
      showDate: show.showDate
        ? show.showDate.split("T")[0]
        : "",
      startTime: show.startTime || "",
      endTime: show.endTime || "",
      ticketPrice: show.ticketPrice || "",
      totalSeats: show.totalSeats || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (showId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this show?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/shows/${showId}`,
        { headers: getHeaders() }
      );

      alert("Show deleted successfully!");
      fetchData();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete show."
      );
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <div style={{ padding: "30px 50px", color: "white" }}>
      <h1>Manage Shows</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "600px",
          marginTop: "25px"
        }}
      >
        <h2>{editingId ? "Edit Show" : "Add New Show"}</h2>

        <label>Select Movie</label>
        <select
          name="movie"
          value={form.movie}
          onChange={handleChange}
          required
        >
          <option value="">Choose Movie</option>
          {movies.map((movie) => (
            <option key={movie._id} value={movie._id}>
              {movie.title}
            </option>
          ))}
        </select>

        <label>Select Theatre</label>
        <select
          name="theatre"
          value={form.theatre}
          onChange={handleChange}
          required
        >
          <option value="">Choose Theatre</option>
          {theatres.map((theatre) => (
            <option key={theatre._id} value={theatre._id}>
              {theatre.name} - {theatre.city}
            </option>
          ))}
        </select>

        <input
          name="screenNumber"
          type="number"
          min="1"
          placeholder="Screen Number"
          value={form.screenNumber}
          onChange={handleChange}
          required
        />

        <label>Show Date</label>
        <input
          name="showDate"
          type="date"
          value={form.showDate}
          onChange={handleChange}
          required
        />

        <label>Start Time</label>
        <input
          name="startTime"
          type="time"
          value={form.startTime}
          onChange={handleChange}
          required
        />

        <label>End Time</label>
        <input
          name="endTime"
          type="time"
          value={form.endTime}
          onChange={handleChange}
          required
        />

        <input
          name="ticketPrice"
          type="number"
          min="1"
          placeholder="Ticket Price (₹)"
          value={form.ticketPrice}
          onChange={handleChange}
          required
        />

        <input
          name="totalSeats"
          type="number"
          min="1"
          placeholder="Total Seats"
          value={form.totalSeats}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editingId ? "Update Show" : "Add Show"}
        </button>

        {editingId && (
          <button type="button" onClick={handleCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2 style={{ marginTop: "40px" }}>
        All Shows ({shows.length})
      </h2>

      {shows.map((show) => (
        <div
          key={show._id}
          style={{
            background: "#1f2937",
            padding: "20px",
            marginTop: "15px",
            borderRadius: "8px"
          }}
        >
          <h3>{show.movie?.title || "Movie unavailable"}</h3>
          <p>
            Theatre: {show.theatre?.name || "Theatre unavailable"}
          </p>
          <p>City: {show.theatre?.city}</p>
          <p>Screen: {show.screenNumber}</p>
          <p>Date: {show.showDate?.split("T")[0]}</p>
          <p>Time: {show.startTime} - {show.endTime}</p>
          <p>Ticket Price: ₹{show.ticketPrice}</p>
          <p>Total Seats: {show.totalSeats}</p>

          <button onClick={() => handleEdit(show)}>
            Edit
          </button>

          <button
            onClick={() => handleDelete(show._id)}
            style={{ marginLeft: "10px" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminShows;
