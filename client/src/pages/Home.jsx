import "./Home.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/movies");
        const data = await response.json();

        setMovies(data.movies || []);
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const featuredMovie = movies[0];

  const nowShowing = movies.filter(
    (movie) => movie.status?.toLowerCase() === "now showing"
  );

  const upcomingMovies = movies.filter(
    (movie) => movie.status?.toLowerCase() === "upcoming"
  );

  const displayMovies = nowShowing.length ? nowShowing : movies;

  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="hero-overlay"></div>

        {featuredMovie?.posterUrl && (
          <img
            className="hero-background"
            src={featuredMovie.posterUrl}
            alt=""
          />
        )}

        <div className="hero-content">
          <span className="hero-tag">YOUR CINEMA EXPERIENCE</span>

          <h1>
            Movies are better
            <br />
            <span>on the big screen.</span>
          </h1>

          <p>
            Discover amazing stories, explore the latest movies
            and book your favourite seats with IMovies.
          </p>

          <div className="hero-buttons">
            <Link
              to={featuredMovie ? `/movies/${featuredMovie._id}` : "/movies"}
              className="primary-btn"
            >
              Explore Featured Movie <span>→</span>
            </Link>

            <Link to="/movies" className="secondary-btn">
              Browse All Movies
            </Link>
          </div>
        </div>

        <div className="hero-bottom-label">
          <span></span> EXPERIENCE THE MAGIC OF CINEMA
        </div>
      </section>

      {/* NOW SHOWING */}
      <section className="movie-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ON THE BIG SCREEN</span>
            <h2>Now Showing</h2>
            <p>Find your next favourite movie.</p>
          </div>

          <Link to="/movies" className="view-all-link">
            View All Movies →
          </Link>
        </div>

        {loading ? (
          <p className="home-message">Loading movies...</p>
        ) : displayMovies.length === 0 ? (
          <div className="home-empty">
            <h3>No movies available yet</h3>
            <p>Our movie collection will appear here soon.</p>
          </div>
        ) : (
          <div className="home-movie-grid">
            {displayMovies.slice(0, 4).map((movie) => (
              <Link
                to={`/movies/${movie._id}`}
                className="home-movie-card"
                key={movie._id}
              >
                <div className="home-poster">
                  <img
                    src={
                      movie.posterUrl ||
                      "https://placehold.co/400x600/111827/d6ad55?text=IMovies"
                    }
                    alt={movie.title}
                  />
                  <span className="poster-status">
                    {movie.status || "Now Showing"}
                  </span>
                  <div className="poster-hover">
                    <span>View Details →</span>
                  </div>
                </div>

                <div className="home-movie-info">
                  <h3>{movie.title}</h3>
                  <p>
                    {Array.isArray(movie.genre)
                      ? movie.genre.join(" • ")
                      : movie.genre || "Cinema"}
                  </p>
                  <div className="movie-meta">
                    <span>{movie.language || "Language TBA"}</span>
                    <span>
                      {movie.duration ? `${movie.duration} min` : ""}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* UPCOMING MOVIES */}
      {upcomingMovies.length > 0 && (
        <section className="upcoming-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">COMING TO CINEMAS</span>
              <h2>Coming Soon</h2>
              <p>Stories worth waiting for.</p>
            </div>
          </div>

          <div className="upcoming-grid">
            {upcomingMovies.slice(0, 4).map((movie) => (
              <Link
                to={`/movies/${movie._id}`}
                className="upcoming-card"
                key={movie._id}
              >
                <img
                  src={
                    movie.posterUrl ||
                    "https://placehold.co/400x600/111827/d6ad55?text=Coming+Soon"
                  }
                  alt={movie.title}
                />
                <div className="upcoming-overlay">
                  <span>COMING SOON</span>
                  <h3>{movie.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <section className="home-cta">
        <span className="section-eyebrow">YOUR NEXT MOVIE NIGHT STARTS HERE</span>
        <h2>Ready for the <span>big screen?</span></h2>
        <p>Find your movie. Choose your seats. Enjoy the show.</p>
        <Link to="/movies" className="primary-btn">
          Book Your Tickets →
        </Link>
      </section>

    </div>
  );
}

export default Home;
