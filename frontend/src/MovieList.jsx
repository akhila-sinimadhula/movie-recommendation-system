import React, { useState, useEffect } from "react";
import axios from "axios";
import "./MovieList.css"; // We'll create this next

const MovieList = () => {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");

  const fetchMovies = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/movies/");
      setMovies(res.data);
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  };

  const searchMovies = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/search/?q=${query}`);
      setMovies(res.data);
    } catch (error) {
      console.error("Error searching movies:", error);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  return (
    <div className="movie-container">
      <h1 className="app-title">🎬 Movie World</h1>

      <form className="search-form" onSubmit={searchMovies}>
        <input
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-btn">Search</button>
      </form>

      <div className="movie-grid">
        {movies.length === 0 ? (
          <p className="no-results">No movies found 😢</p>
        ) : (
          movies.map((movie) => (
            <div className="movie-card" key={movie.id}>
              <img
                src={movie.poster || "https://via.placeholder.com/300x400?text=No+Image"}
                alt={movie.title}
                className="movie-poster"
              />
              <div className="movie-info">
                <h3>{movie.title}</h3>
                <p><strong>Genre:</strong> {movie.genre}</p>
                <p className="description">{movie.description}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MovieList;
