import "./MyBookings.css";
import { useEffect, useState } from "react";
import axios from "axios";
import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  const fetchBookings = async () => {
    try {
      setError("");
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/bookings/my-bookings",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookings(response.data.bookings || []);
    } catch (err) {
      setError("Unable to load your bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      setCancellingId(bookingId);
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      window.alert("Booking cancelled successfully!");
      await fetchBookings();
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancellingId("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getMovie = (booking) => {
    return (
      booking.movie ||
      booking.show?.movie ||
      booking.showId?.movie ||
      booking.movieId ||
      {}
    );
  };

  const getShow = (booking) => {
    return booking.show || booking.showId || {};
  };

  const getSeats = (booking) => {
    const seats = booking.seats || booking.bookedSeats || [];

    if (!Array.isArray(seats)) return "Not available";

    return seats
      .map((seat) => {
        if (typeof seat === "string") return seat;
        return seat.seatNumber || seat.seatName || seat.number || seat._id;
      })
      .filter(Boolean)
      .join(", ") || "Not available";
  };

  const getStatusClass = (status) => {
    const value = (status || "pending").toLowerCase();

    if (value === "confirmed") return "status-confirmed";
    if (value === "cancelled") return "status-cancelled";
    return "status-pending";
  };

  if (loading) {
    return (
      <div className="bookings-page">
        <div className="bookings-loading">
          <div className="booking-spinner"></div>
          <p>Loading your movie tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-page">
      <div className="bookings-container">

        {/* PAGE HEADER */}
        <header className="bookings-header">
          <div>
            <span className="bookings-eyebrow">YOUR CINEMA JOURNEY</span>
            <h1>My <span>Bookings</span></h1>
            <p>All your movie tickets, together in one place.</p>
          </div>

          <div className="booking-count">
            <strong>{bookings.length}</strong>
            <span>Total Bookings</span>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div className="bookings-error">
            <p>{error}</p>
            <button onClick={fetchBookings}>Try Again</button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!error && bookings.length === 0 && (
          <div className="bookings-empty">
            <div className="empty-ticket">🎟️</div>
            <h2>No bookings yet</h2>
            <p>
              Your next cinema experience is just a few clicks away.
            </p>
            <a href="/movies" className="browse-movies-btn">
              Explore Movies <span>→</span>
            </a>
          </div>
        )}

        {/* BOOKING LIST */}
        <div className="bookings-list">
          {bookings.map((booking) => {
            const movie = getMovie(booking);
            const show = getShow(booking);

            const title = movie.title || "Movie Ticket";
            const poster = movie.posterUrl;
            const showDate = show.showDate || show.date || booking.showDate;
            const showTime = show.showTime || show.time || booking.showTime;
            const theatre =
              show.theatre?.name ||
              show.theatreId?.name ||
              booking.theatre?.name ||
              "Cinema details unavailable";

            const status = booking.bookingStatus || "pending";
            const paymentStatus = booking.paymentStatus || "Not available";

            return (
              <article className="booking-card" key={booking._id}>
                <div className="booking-poster">
                  {poster ? (
                    <img src={poster} alt={title} />
                  ) : (
                    <div className="booking-poster-placeholder">
                      <span>IMovies</span>
                    </div>
                  )}
                </div>

                <div className="booking-content">
                  <div className="booking-top-row">
                    <div>
                      <span className="booking-label">MOVIE TICKET</span>
                      <h2>{title}</h2>
                    </div>

                    <span className={`booking-status ${getStatusClass(status)}`}>
                      {status}
                    </span>
                  </div>

                  <div className="booking-details-grid">
                    <div className="booking-detail">
                      <span>BOOKING ID</span>
                      <strong>{booking._id}</strong>
                    </div>

                    <div className="booking-detail">
                      <span>SHOW DATE</span>
                      <strong>{formatDate(showDate)}</strong>
                    </div>

                    <div className="booking-detail">
                      <span>SHOW TIME</span>
                      <strong>{showTime || "Not available"}</strong>
                    </div>

                    <div className="booking-detail">
                      <span>THEATRE</span>
                      <strong>{theatre}</strong>
                    </div>

                    <div className="booking-detail">
                      <span>SEATS</span>
                      <strong>{getSeats(booking)}</strong>
                    </div>

                    <div className="booking-detail">
                      <span>PAYMENT</span>
                      <strong className="payment-value">{paymentStatus}</strong>
                    </div>
                  </div>

                  <div className="booking-bottom-row">
                    <div className="booking-amount">
                      <span>TOTAL AMOUNT</span>
                      <strong>₹{booking.totalAmount ?? 0}</strong>
                    </div>

                    {status.toLowerCase() === "confirmed" && (
                      <button
                        className="cancel-booking-btn"
                        onClick={() => handleCancelBooking(booking._id)}
                        disabled={cancellingId === booking._id}
                      >
                        {cancellingId === booking._id
                          ? "Cancelling..."
                          : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </div>
  );
}

export default MyBookings;
