
import { Link } from "react-router-dom";
import "./MovieCard.css";

function MovieCard({ movie }) {
  const genres = Array.isArray(movie.genre)
    ? movie.genre.join(" • ")
    : movie.genre || "Movie";

  const status = (movie.status || "Now Showing")
    .replace(/_/g, " ");

  return (
    <article className="movie-card">
      <div className="movie-poster">
        <img
          src={movie.posterUrl || "https://placehold.co/300x450?text=No+Poster"}
          alt={movie.title}
          loading="lazy"
        />

        <span className="movie-status">
          {status}
        </span>

        <div className="poster-overlay">
          <Link
            to={`/movies/${movie._id}`}
            className="poster-view-link"
          >
            View Movie
          </Link>
        </div>
      </div>

      <div className="movie-info">
        <h2 title={movie.title}>{movie.title}</h2>

        <p className="movie-genres">{genres}</p>

        <div className="movie-meta">
          <span>{movie.language || "Language N/A"}</span>
          <span className="meta-dot">•</span>
          <span>{movie.duration} min</span>
        </div>

        <Link
          to={`/movies/${movie._id}`}
          className="details-link"
        >
          View Details <span>→</span>
        </Link>
      </div>
    </article>
  );
}

export default MovieCard;
