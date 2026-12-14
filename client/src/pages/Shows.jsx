
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import "./Shows.css";

function Shows() {
  const { movieId } = useParams();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShows = async () => {
      try {
        setLoading(true);
        setError("");

        const [movieResponse, showsResponse] = await Promise.all([
          axios.get(`http://localhost:5000/api/movies/${movieId}`),
          axios.get("http://localhost:5000/api/shows")
        ]);

        const selectedMovie = movieResponse.data.movie;
        const allShows = showsResponse.data.shows || [];

        setMovie(selectedMovie);

        const filteredShows = allShows.filter(
          (show) => show.movie?._id === movieId
        );

        setShows(filteredShows);
      } catch (err) {
        console.error("Shows loading error:", err);
        setError("Unable to load movie or shows. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchShows();
  }, [movieId]);

  if (loading) {
    return <div className="shows-message">Loading available shows...</div>;
  }

  if (error) {
    return <div className="shows-message error-message">{error}</div>;
  }

  if (!movie) {
    return <div className="shows-message">Movie not found.</div>;
  }

  const groupedShows = shows.reduce((groups, show) => {
    const theatreId = show.theatre?._id || "unknown";

    if (!groups[theatreId]) {
      groups[theatreId] = {
        theatre: show.theatre,
        shows: []
      };
    }

    groups[theatreId].shows.push(show);
    return groups;
  }, {});

  return (
    <main className="shows-page">
      <section className="shows-header">
        <Link to={`/movies/${movieId}`} className="back-link">
          ← Back to Movie
        </Link>

        <p className="section-eyebrow">IMOVIES EXPERIENCE</p>
        <h1>Choose Your Show</h1>
        <p className="shows-subtitle">
          Select your preferred cinema and showtime to book tickets.
        </p>

        <div className="selected-movie">
          {movie.posterUrl && (
            <img src={movie.posterUrl} alt={movie.title} />
          )}

          <div>
            <span className="movie-label">YOUR SELECTED MOVIE</span>
            <h2>{movie.title}</h2>
            <p>
              {movie.language} · {movie.duration} min
            </p>
            <p>{movie.genre?.join(" / ")}</p>
          </div>
        </div>
      </section>

      <section className="shows-content">
        <div className="shows-section-heading">
          <div>
            <p className="section-eyebrow">NOW SHOWING</p>
            <h2>Available Cinemas</h2>
          </div>
          <span>{shows.length} Shows Available</span>
        </div>

        {shows.length === 0 ? (
          <div className="no-shows">
            <h3>No Shows Available</h3>
            <p>
              There are currently no scheduled shows for {movie.title}.
              Please check back later.
            </p>
            <Link to="/movies">Explore Other Movies</Link>
          </div>
        ) : (
          <div className="theatre-list">
            {Object.values(groupedShows).map((group, index) => (
              <article
                className="theatre-card"
                key={group.theatre?._id || index}
              >
                <div className="theatre-info">
                  <div className="theatre-icon">🎬</div>
                  <div>
                    <h3>
                      {group.theatre?.name || "Cinema"}
                    </h3>
                    <p>
                      {group.theatre?.location || ""}
                      {group.theatre?.location && group.theatre?.city
                        ? ", "
                        : ""}
                      {group.theatre?.city || ""}
                    </p>
                  </div>
                </div>

                <div className="show-list">
                  {group.shows.map((show) => (
                    <div className="show-option" key={show._id}>
                      <div className="show-details">
                        <span className="show-date">
                          {new Date(show.showDate).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            }
                          )}
                        </span>
                        <strong>{show.startTime}</strong>
                        <span>Screen {show.screenNumber}</span>
                        <span className="ticket-price">
                          ₹{show.ticketPrice}
                        </span>
                      </div>

                      <Link
                        to={`/shows/${show._id}/seats`}
                        className="select-seats-btn"
                      >
                        Select Seats <span>→</span>
                      </Link>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="shows-footer">
        <p>Enjoy your movie experience with IMovies.</p>
      </footer>
    </main>
  );
}

export default Shows;
