
import "./Movies.css";
import MovieCard from "../components/MovieCard";
import { useEffect, useState } from "react";
import axios from "axios";

function Movies() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [language, setLanguage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMovies = async (filters = { search, genre, language }) => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:5000/api/movies",
        {
          params: filters
        }
      );
      
      console.log("Movies API Response:", response.data);

      setMovies(response.data.movies || []);
    } catch (err) {
      setError("Unable to load movies. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies({ search: "", genre: "", language: "" });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMovies();
  };

  const handleReset = () => {
    setSearch("");
    setGenre("");
    setLanguage("");
    fetchMovies({ search: "", genre: "", language: "" });
  };

  return (
    <div className="movies-container">
      <section className="movies-hero">
        <div className="movies-hero-content">
          <span className="movies-eyebrow">YOUR CINEMA EXPERIENCE</span>
          <h1>
            Discover Your Next
            <span> Favourite Movie.</span>
          </h1>
          <p>
            Explore the latest blockbusters, timeless classics and
            unforgettable stories. Find your movie and book your experience.
          </p>
        </div>
        <div className="hero-decoration">IM</div>
      </section>

      <section className="movie-catalogue">
        <div className="catalogue-heading">
          <div>
            <span className="section-eyebrow">EXPLORE THE COLLECTION</span>
            <h2>Movies</h2>
            <p>Find something worth watching.</p>
          </div>

          <div className="movie-count">
            <strong>{movies.length}</strong>
            <span>Movies</span>
          </div>
        </div>

        <form className="movie-filters" onSubmit={handleSearch}>
          <div className="search-field">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search by movie name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
          >
            <option value="">All Genres</option>
            <option value="Action">Action</option>
            <option value="Comedy">Comedy</option>
            <option value="Drama">Drama</option>
            <option value="Thriller">Thriller</option>
            <option value="Sci-Fi">Sci-Fi</option>
            <option value="Romance">Romance</option>
            <option value="Adventure">Adventure</option>
            <option value="Crime">Crime</option>
            <option value="Fantasy">Fantasy</option>
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Tamil">Tamil</option>
            <option value="Telugu">Telugu</option>
          </select>

          <button type="submit" className="filter-button">
            Search Movies
          </button>

          <button
            type="button"
            className="reset-button"
            onClick={handleReset}
          >
            Reset
          </button>
        </form>

        {loading && (
          <div className="movies-message">
            <div className="loading-spinner"></div>
            <p>Loading your movies...</p>
          </div>
        )}

        {error && (
          <div className="movies-message error-message">
            <p>{error}</p>
            <button onClick={() => fetchMovies()}>Try Again</button>
          </div>
        )}

        {!loading && !error && (
          movies.length === 0 ? (
            <div className="movies-message empty-message">
              <span>🎬</span>
              <h3>No movies found</h3>
              <p>Try another search or change your filters.</p>
              <button onClick={handleReset}>Show All Movies</button>
            </div>
          ) : (
            <div className="movies-grid">
              {movies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}

export default Movies;
