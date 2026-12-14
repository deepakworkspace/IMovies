
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [shows, setShows] = useState([]);
  const [selectedShow, setSelectedShow] = useState("");
  const [generating, setGenerating] = useState(false);
  const [seatMessage, setSeatMessage] = useState("");
  const [seatError, setSeatError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Login token not found. Please login again.");
    }

    return {
      Authorization: `Bearer ${token}`
    };
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const headers = getHeaders();

        const [statsResponse, showsResponse] = await Promise.all([
          axios.get(`${API}/dashboard/stats`, { headers }),
          axios.get(`${API}/shows`, { headers })
        ]);

        setStats(statsResponse.data.stats);

        const showList = showsResponse.data.shows || [];
        setShows(showList);

        if (showList.length > 0) {
          setSelectedShow(showList[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleGenerateSeats = async () => {
    if (!selectedShow) {
      setSeatError("Please select a show.");
      return;
    }

    try {
      setGenerating(true);
      setSeatMessage("");
      setSeatError("");

      const response = await axios.post(
        `${API}/seats/generate`,
        { showId: selectedShow },
        { headers: getHeaders() }
      );

      setSeatMessage(
        `${response.data.message}. Total seats generated: ${response.data.count}`
      );
    } catch (err) {
      setSeatError(
        err.response?.data?.message ||
        err.message ||
        "Unable to generate seats."
      );
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const dashboardItems = [
    { title: "Total Users", value: stats.totalUsers },
    { title: "Total Movies", value: stats.totalMovies },
    { title: "Total Theatres", value: stats.totalTheatres },
    { title: "Total Shows", value: stats.totalShows },
    { title: "Total Bookings", value: stats.totalBookings },
    { title: "Confirmed Bookings", value: stats.confirmedBookings },
    { title: "Cancelled Bookings", value: stats.cancelledBookings },
    { title: "Pending Bookings", value: stats.pendingBookings }
  ];

  return (
    <div style={{ padding: "30px 50px", color: "white" }}>
      <h1>Admin Dashboard</h1>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        <Link to="/admin/movies" style={linkStyle}>
          Manage Movies
        </Link>

        <Link to="/admin/theatres" style={linkStyle}>
          Manage Theatres
        </Link>

        <Link to="/admin/shows" style={linkStyle}>
          Manage Shows
        </Link>
      </div>

      <div
        style={{
          background: "#1f2937",
          padding: "25px",
          borderRadius: "10px",
          marginTop: "30px"
        }}
      >
        <h2>Generate Seats</h2>

        <p style={{ color: "#d1d5db" }}>
          Select an existing show to generate its seats.
        </p>

        <select
          value={selectedShow}
          onChange={(e) => {
            setSelectedShow(e.target.value);
            setSeatMessage("");
            setSeatError("");
          }}
          style={{
            padding: "12px",
            width: "100%",
            maxWidth: "450px",
            marginTop: "12px",
            borderRadius: "6px"
          }}
        >
          {shows.length === 0 && (
            <option value="">No shows available</option>
          )}

          {shows.map((show) => (
            <option key={show._id} value={show._id}>
              {(show.movie?.title || show.movie?.name || "Movie")} - 
              {` ${show.totalSeats} seats`}
            </option>
          ))}
        </select>

        <div>
          <button
            onClick={handleGenerateSeats}
            disabled={generating || !selectedShow}
            style={{
              marginTop: "15px",
              padding: "12px 20px",
              background: "#facc15",
              color: "#111827",
              border: "none",
              borderRadius: "6px",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            {generating ? "Generating..." : "Generate Seats"}
          </button>
        </div>

        {seatMessage && (
          <p style={{ color: "#4ade80", marginTop: "15px" }}>
            {seatMessage}
          </p>
        )}

        {seatError && (
          <p style={{ color: "#f87171", marginTop: "15px" }}>
            {seatError}
          </p>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          marginTop: "30px"
        }}
      >
        {dashboardItems.map((item) => (
          <div
            key={item.title}
            style={{
              background: "#1f2937",
              padding: "25px",
              borderRadius: "10px"
            }}
          >
            <h3>{item.title}</h3>
            <h2 style={{ color: "#facc15", marginTop: "12px" }}>
              {item.value}
            </h2>
          </div>
        ))}
      </div>
    </div>
  );
}

const linkStyle = {
  display: "inline-block",
  marginTop: "15px",
  padding: "10px 18px",
  background: "#facc15",
  color: "#111827",
  textDecoration: "none",
  borderRadius: "5px",
  fontWeight: "bold"
};

export default AdminDashboard;
