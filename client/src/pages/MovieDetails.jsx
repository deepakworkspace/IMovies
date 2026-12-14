import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import "./MovieDetails.css";

function MovieDetails() {
  const { id } = useParams();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://localhost:5000/api/movies/${id}`
        );

        setMovie(response.data.movie);
      } catch (err) {
        setError("Unable to load movie details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <div className="details-message">
        <div className="details-loader"></div>
        <p>Loading movie experience...</p>
      </div>
    );
  }

  if (error) {
    return <div className="details-message error-message">{error}</div>;
  }

  if (!movie) {
    return (
      <div className="details-message">
        <h2>Movie not found</h2>
        <Link to="/movies" className="back-movies-link">
          Explore Movies
        </Link>
      </div>
    );
  }

  const genres = Array.isArray(movie.genre)
    ? movie.genre
    : movie.genre
      ? [movie.genre]
      : [];

  const cast = Array.isArray(movie.cast) ? movie.cast : [];

  const formattedDate = movie.releaseDate
    ? new Date(movie.releaseDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const status = (movie.status || "not available").replace(/_/g, " ");

  return (
    <main className="movie-details-page">
      <section
        className="movie-details-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(8, 12, 25, 0.98) 15%, rgba(8, 12, 25, 0.82) 55%, rgba(8, 12, 25, 0.55)), url("${movie.posterUrl || ""}")`,
        }}
      >
        <div className="movie-details-container">
          <div className="movie-details-layout">
            <div className="details-poster-wrapper">
              <img
                className="details-poster"
                src={
                  movie.posterUrl ||
                  "https://placehold.co/400x600?text=No+Poster"
                }
                alt={movie.title}
              />
            </div>

            <div className="movie-details-content">
              <span className="details-eyebrow">NOW SHOWING ON IMOVIES</span>

              <h1>{movie.title}</h1>

              <div className="details-meta">
                {genres.map((genre, index) => (
                  <span className="genre-tag" key={index}>
                    {genre}
                  </span>
                ))}
                <span>{movie.language || "Language unavailable"}</span>
                <span>
                  {movie.duration
                    ? `${movie.duration} min`
                    : "Duration unavailable"}
                </span>
              </div>

              <div className="details-status">
                <span className={`status-dot ${status.replace(/\s+/g, "-")}`}></span>
                {status}
              </div>

              <p className="details-description">
                {movie.description || "No description available for this movie."}
              </p>

              <div className="details-actions">
                <Link
                  to={`/movies/${movie._id}/shows`}
                  className="book-tickets-btn"
                >
                  <span>Book Tickets</span>
                  <span>→</span>
                </Link>

                <Link to="/movies" className="explore-movies-btn">
                  Explore Movies
                </Link>
              </div>

              <div className="details-info-grid">
                <div className="details-info-item">
                  <span>DIRECTOR</span>
                  <strong>{movie.director || "Not available"}</strong>
                </div>

                <div className="details-info-item">
                  <span>RELEASE DATE</span>
                  <strong>{formattedDate}</strong>
                </div>

                <div className="details-info-item">
                  <span>LANGUAGE</span>
                  <strong>{movie.language || "Not available"}</strong>
                </div>

                <div className="details-info-item">
                  <span>RUNTIME</span>
                  <strong>
                    {movie.duration ? `${movie.duration} minutes` : "Not available"}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {cast.length > 0 && (
        <section className="movie-cast-section">
          <div className="movie-details-container">
            <span className="section-eyebrow">THE PEOPLE BEHIND THE MOVIE</span>
            <h2>Cast & Crew</h2>

            <div className="cast-list">
              {cast.map((person, index) => (
                <div className="cast-item" key={index}>
                  <div className="cast-avatar">
                    {(typeof person === "string" ? person : person.name || "?")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <span>
                    {typeof person === "string" ? person : person.name || "Cast member"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="details-bottom-cta">
        <div className="movie-details-container">
          <div>
            <span className="section-eyebrow">YOUR NEXT MOVIE EXPERIENCE</span>
            <h2>Ready for the big screen?</h2>
            <p>Choose your show and book your favourite seats.</p>
          </div>

          <Link
            to={`/movies/${movie._id}/shows`}
            className="book-tickets-btn"
          >
            Book Your Seats <span>→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

export default MovieDetails;