
import { useEffect, useState } from "react";
import axios from "axios";

function AdminTheatres() {
  const initialForm = {
    name: "",
    location: "",
    city: "",
    address: "",
    screens: ""
  };

  const [theatres, setTheatres] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchTheatres = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/theatres"
      );
      setTheatres(response.data.theatres);
    } catch (err) {
      setError("Unable to load theatres.");
    }
  };

  useEffect(() => {
    fetchTheatres();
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

    const theatreData = {
      ...form,
      screens: Number(form.screens)
    };

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/theatres/${editingId}`,
          theatreData,
          { headers: getHeaders() }
        );

        alert("Theatre updated successfully!");
      } else {
        await axios.post(
          "http://localhost:5000/api/theatres",
          theatreData,
          { headers: getHeaders() }
        );

        alert("Theatre added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      fetchTheatres();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save theatre."
      );
    }
  };

  const handleEdit = (theatre) => {
    setEditingId(theatre._id);

    setForm({
      name: theatre.name || "",
      location: theatre.location || "",
      city: theatre.city || "",
      address: theatre.address || "",
      screens: theatre.screens || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (theatreId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this theatre?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:5000/api/theatres/${theatreId}`,
        { headers: getHeaders() }
      );

      alert("Theatre deleted successfully!");
      fetchTheatres();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete theatre."
      );
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <div style={{ padding: "30px 50px", color: "white" }}>
      <h1>Manage Theatres</h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "600px",
          marginTop: "25px"
        }}
      >
        <h2>{editingId ? "Edit Theatre" : "Add New Theatre"}</h2>

        <input
          name="name"
          placeholder="Theatre Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="location"
          placeholder="Location"
          value={form.location}
          onChange={handleChange}
          required
        />

        <input
          name="city"
          placeholder="City"
          value={form.city}
          onChange={handleChange}
          required
        />

        <textarea
          name="address"
          placeholder="Full Address"
          value={form.address}
          onChange={handleChange}
          required
        />

        <input
          name="screens"
          type="number"
          min="1"
          placeholder="Number of Screens"
          value={form.screens}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editingId ? "Update Theatre" : "Add Theatre"}
        </button>

        {editingId && (
          <button type="button" onClick={handleCancelEdit}>
            Cancel Edit
          </button>
        )}
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h2 style={{ marginTop: "40px" }}>
        All Theatres ({theatres.length})
      </h2>

      {theatres.map((theatre) => (
        <div
          key={theatre._id}
          style={{
            background: "#1f2937",
            padding: "20px",
            marginTop: "15px",
            borderRadius: "8px"
          }}
        >
          <h3>{theatre.name}</h3>
          <p>{theatre.location}, {theatre.city}</p>
          <p>{theatre.address}</p>
          <p>Screens: {theatre.screens}</p>

          <button onClick={() => handleEdit(theatre)}>
            Edit
          </button>

          <button
            onClick={() => handleDelete(theatre._id)}
            style={{ marginLeft: "10px" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminTheatres;
