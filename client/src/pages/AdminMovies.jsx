
import { useEffect, useState } from "react";
import axios from "axios";

function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const initialForm = {
    title: "",
    description: "",
    genre: "",
    language: "",
    duration: "",
    releaseDate: "",
    posterUrl: "",
    director: "",
    cast: "",
    status: "upcoming"
  };

  const [form, setForm] = useState(initialForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchMovies = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/movies"
      );

      setMovies(response.data.movies);
    } catch (err) {
      setError("Unable to load movies.");
    }
  };

  useEffect(() => {
    fetchMovies();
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

    const movieData = {
      ...form,
      genre: form.genre.split(",").map((item) => item.trim()),
      cast: form.cast
        ? form.cast.split(",").map((item) => item.trim())
        : [],
      duration: Number(form.duration)
    };

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/movies/${editingId}`,
          movieData,
          { headers: getHeaders() }
        );

        alert("Movie updated successfully!");
      } else {
        await axios.post(
          "http://localhost:5000/api/movies",
          movieData,
          { headers: getHeaders() }
        );

        alert("Movie added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      fetchMovies();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save movie."
      );
    }
  };

  const handleEdit = (movie) => {
    setEditingId(movie._id);

    setForm({
      title: movie.title || "",
      description: movie.description || "",
      genre: movie.genre?.join(", ") || "",
      language: movie.language || "",
      duration: movie.duration || "",
      releaseDate: movie.releaseDate
        ? movie.releaseDate.split("T")[0]
        : "",
      posterUrl: movie.posterUrl || "",
      director: movie.director || "",
      cast: movie.cast?.join(", ") || "",
      status: movie.status || "upcoming"
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (movieId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this movie?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/movies/${movieId}`,
        { headers: getHeaders() }
      );

      alert("Movie deleted successfully!");
      fetchMovies();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete movie."
      );
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <div style={{ padding: "30px 50px", color: "white" }}>
      <h1>Manage Movies</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "600px",
          marginTop: "25px"
        }}
      >
        <h2>{editingId ? "Edit Movie" : "Add New Movie"}</h2>

        <input name="title" placeholder="Movie Title" value={form.title} onChange={handleChange} required />

        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} required />

        <input name="genre" placeholder="Genre (Action, Drama)" value={form.genre} onChange={handleChange} required />

        <input name="language" placeholder="Language" value={form.language} onChange={handleChange} required />

        <input name="duration" type="number" placeholder="Duration in minutes" value={form.duration} onChange={handleChange} required />

        <label>Release Date</label>
        <input name="releaseDate" type="date" value={form.releaseDate} onChange={handleChange} />

        <input name="posterUrl" placeholder="Poster Image URL" value={form.posterUrl} onChange={handleChange} />

        <input name="director" placeholder="Director" value={form.director} onChange={handleChange} />

        <input name="cast" placeholder="Cast (Actor 1, Actor 2)" value={form.cast} onChange={handleChange} />

        <select name="status" value={form.status} onChange={handleChange}>
          <option value="upcoming">Upcoming</option>
          <option value="now_showing">Now Showing</option>
          <option value="ended">Ended</option>
        </select>

        <button type="submit">
          {editingId ? "Update Movie" : "Add Movie"}
        </button>

        {editingId && (
          <button type="button" onClick={handleCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2 style={{ marginTop: "40px" }}>All Movies ({movies.length})</h2>

      {movies.map((movie) => (
        <div
          key={movie._id}
          style={{
            background: "#1f2937",
            padding: "20px",
            marginTop: "15px",
            borderRadius: "8px"
          }}
        >
          <h3>{movie.title}</h3>
          <p>{movie.genre?.join(", ")}</p>
          <p>{movie.language} | {movie.duration} minutes</p>
          <p>Status: {movie.status}</p>

          <button onClick={() => handleEdit(movie)}>
            Edit
          </button>

          <button
            onClick={() => handleDelete(movie._id)}
            style={{ marginLeft: "10px" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminMovies;
