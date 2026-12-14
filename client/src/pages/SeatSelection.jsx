
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import socket from "../socket";
import "./SeatSelection.css";

function SeatSelection() {
  const { showId } = useParams();

  const [seats, setSeats] = useState([]);
  const [show, setShow] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [lockedSeat, setLockedSeat] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [error, setError] = useState("");

  const fetchSeats = useCallback(async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/seats/${showId}`
      );

      setSeats(response.data.seats || []);
      setError("");
    } catch (err) {
      console.error("Seat loading error:", err);
      setError("Unable to load seats. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [showId]);

  const fetchShow = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/shows"
      );

      const currentShow = (response.data.shows || []).find(
        (item) => item._id === showId
      );

      setShow(currentShow || null);
    } catch (err) {
      console.error("Show details error:", err);
    }
  };

  useEffect(() => {
    fetchSeats();
    fetchShow();

    socket.emit("join-show", showId);

    const handleSeatUpdate = () => {
      fetchSeats();
    };

    socket.on("seat-updated", handleSeatUpdate);

    return () => {
      socket.off("seat-updated", handleSeatUpdate);
    };
  }, [showId, fetchSeats]);

  // Five-minute countdown timer
  useEffect(() => {
    if (!lockedSeat?.lockedUntil) {
      setRemainingSeconds(0);
      return;
    }

    const updateCountdown = () => {
      const expiryTime = new Date(lockedSeat.lockedUntil).getTime();

      const seconds = Math.max(
        0,
        Math.ceil((expiryTime - Date.now()) / 1000)
      );

      setRemainingSeconds(seconds);

      if (seconds === 0) {
        setLockedSeat(null);
        setSelectedSeat(null);
        setBooking(null);
        setError("Your seat lock has expired. Please select a seat again.");
        fetchSeats();
      }
    };

    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [lockedSeat, fetchSeats]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  const handleLockSeat = async () => {
    if (!selectedSeat || actionLoading) return;

    try {
      setActionLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/seats/lock",
        { seatId: selectedSeat._id },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setLockedSeat(response.data.seat);
      setSelectedSeat(null);

      alert("Seat locked successfully for 5 minutes!");

      await fetchSeats();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to lock seat.");
      await fetchSeats();
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateBooking = async () => {
    if (!lockedSeat || actionLoading) return;

    try {
      setActionLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/bookings",
        {
          showId,
          seatIds: [lockedSeat._id]
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setBooking(response.data.booking);
      alert("Booking created successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Booking creation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!booking || actionLoading) return;

    try {
      setActionLoading(true);

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/bookings/payment",
        { bookingId: booking._id },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Payment successful! Your booking is confirmed.");

      setBooking(null);
      setLockedSeat(null);
      setSelectedSeat(null);

      await fetchSeats();
    } catch (err) {
      alert(err.response?.data?.message || "Payment failed.");
      await fetchSeats();
    } finally {
      setActionLoading(false);
    }
  };

  // Group seats by row
  const groupedSeats = seats.reduce((groups, seat) => {
    const match = seat.seatNumber?.match(/^([A-Za-z]+)/);
    const row = match ? match[1].toUpperCase() : "Other";

    if (!groups[row]) {
      groups[row] = [];
    }

    groups[row].push(seat);
    return groups;
  }, {});

  const seatRows = Object.entries(groupedSeats).sort(
    ([a], [b]) => a.localeCompare(b)
  );

  const availableCount = seats.filter(
    (seat) => seat.status === "available"
  ).length;

  if (loading) {
    return (
      <div className="seat-message">
        <div className="seat-loader"></div>
        <p>Preparing your cinema seats...</p>
      </div>
    );
  }

  return (
    <main className="seat-page">
      <header className="seat-header">
        <Link to="/movies" className="seat-back-link">
          ← Back to Movies
        </Link>

        <p className="seat-eyebrow">IMOVIES BOOKING</p>
        <h1>Select Your Seats</h1>
        <p className="seat-header-subtitle">
          Choose your preferred seat and enjoy the movie.
        </p>
      </header>

      <div className="seat-layout">
        <section className="seat-main">
          {show && (
            <div className="seat-movie-info">
              <div>
                <span className="seat-info-label">MOVIE</span>
                <h2>{show.movie?.title || "Movie"}</h2>
                <p>
                  {show.movie?.language || ""}
                  {show.movie?.duration
                    ? ` · ${show.movie.duration} min`
                    : ""}
                </p>
              </div>

              <div>
                <span className="seat-info-label">CINEMA</span>
                <h3>{show.theatre?.name || "Cinema"}</h3>
                <p>
                  {show.theatre?.city || ""}
                  {show.theatre?.location
                    ? ` · ${show.theatre.location}`
                    : ""}
                </p>
              </div>

              <div>
                <span className="seat-info-label">SHOW TIME</span>
                <h3>{show.startTime}</h3>
                <p>
                  {new Date(show.showDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </p>
              </div>
            </div>
          )}

          <div className="screen-container">
            <div className="screen-shape"></div>
            <p>SCREEN THIS WAY</p>
          </div>

          <div className="seat-legend">
            <div>
              <span className="legend-seat available-seat"></span>
              Available
            </div>
            <div>
              <span className="legend-seat selected-seat"></span>
              Selected
            </div>
            <div>
              <span className="legend-seat unavailable-seat"></span>
              Booked / Locked
            </div>
          </div>

          {error && <p className="seat-error">{error}</p>}

          {seats.length === 0 ? (
            <div className="seat-empty">
              <h3>No Seats Found</h3>
              <p>Seats are not available for this show.</p>
              <button onClick={fetchSeats}>Try Again</button>
            </div>
          ) : (
            <div className="seat-grid">
              {seatRows.map(([row, rowSeats]) => (
                <div className="seat-row" key={row}>
                  <span className="row-label">{row}</span>

                  <div className="row-seats">
                    {rowSeats
                      .sort((a, b) =>
                        a.seatNumber.localeCompare(
                          b.seatNumber,
                          undefined,
                          { numeric: true }
                        )
                      )
                      .map((seat) => {
                        const isSelected =
                          selectedSeat?._id === seat._id;

                        const isLocked =
                          lockedSeat?._id === seat._id;

                        const isAvailable =
                          seat.status === "available";

                        return (
                          <button
                            key={seat._id}
                            type="button"
                            className={`cinema-seat ${
                              isSelected
                                ? "seat-selected"
                                : isLocked
                                ? "seat-locked"
                                : isAvailable
                                ? "seat-available"
                                : "seat-unavailable"
                            }`}
                            disabled={!isAvailable || !!lockedSeat}
                            onClick={() => setSelectedSeat(seat)}
                            title={`${seat.seatNumber} - ${seat.status}`}
                          >
                            {seat.seatNumber}
                          </button>
                        );
                      })}
                  </div>

                  <span className="row-label">{row}</span>
                </div>
              ))}
            </div>
          )}

          <p className="available-count">
            {availableCount} seats currently available
          </p>
        </section>

        <aside className="seat-sidebar">
          <div className="booking-card">
            <p className="seat-eyebrow">YOUR SELECTION</p>
            <h2>Booking Summary</h2>

            <div className="summary-line">
              <span>Movie</span>
              <strong>{show?.movie?.title || "Not available"}</strong>
            </div>

            <div className="summary-line">
              <span>Show Time</span>
              <strong>{show?.startTime || "Not available"}</strong>
            </div>

            <div className="summary-line">
              <span>Ticket Price</span>
              <strong>₹{show?.ticketPrice ?? "—"}</strong>
            </div>

            <div className="summary-divider"></div>

            {selectedSeat && !lockedSeat && (
              <div className="selected-summary">
                <span>Selected Seat</span>
                <strong>{selectedSeat.seatNumber}</strong>

                <button
                  className="seat-primary-btn"
                  onClick={handleLockSeat}
                  disabled={actionLoading}
                >
                  {actionLoading ? "Please wait..." : "Lock This Seat"}
                </button>
              </div>
            )}

            {lockedSeat && (
              <div className="selected-summary">
                <span>Locked Seat</span>
                <strong>{lockedSeat.seatNumber}</strong>

                <div
                  style={{
                    marginTop: "15px",
                    padding: "14px",
                    borderRadius: "8px",
                    background: "#292524",
                    textAlign: "center"
                  }}
                >
                  <p style={{ margin: "0 0 6px", color: "#d6d3d1" }}>
                    Seat lock expires in
                  </p>

                  <strong
                    style={{
                      fontSize: "30px",
                      color: remainingSeconds <= 60 ? "#f87171" : "#facc15",
                      fontVariantNumeric: "tabular-nums"
                    }}
                  >
                    {formatTime(remainingSeconds)}
                  </strong>
                </div>

                {!booking && (
                  <button
                    className="seat-primary-btn"
                    onClick={handleCreateBooking}
                    disabled={actionLoading || remainingSeconds === 0}
                  >
                    {actionLoading
                      ? "Please wait..."
                      : "Continue to Booking"}
                  </button>
                )}
              </div>
            )}

            {booking && (
              <div className="selected-summary">
                <span>Booking Reference</span>
                <strong className="booking-reference">
                  {booking._id}
                </strong>

                <div className="total-amount">
                  <span>Total Amount</span>
                  <strong>₹{booking.totalAmount}</strong>
                </div>

                <button
                  className="seat-primary-btn"
                  onClick={handlePayment}
                  disabled={actionLoading}
                >
                  {actionLoading
                    ? "Processing..."
                    : "Proceed to Payment"}
                </button>
              </div>
            )}

            {!selectedSeat && !lockedSeat && !booking && (
              <p className="selection-hint">
                Select an available seat from the seating layout to continue.
              </p>
            )}

            <p className="payment-note">
              Demo payment only. No real money will be charged.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default SeatSelection;
