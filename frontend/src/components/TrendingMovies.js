import React from "react";
import MovieCard from "./MovieCard";

const TrendingMovies = ({ movies }) => {
  if (!movies || movies.length === 0) return null;

  return (
    <div style={{ marginTop: "40px" }}>
      <h2 style={{ color: "black", textAlign: "center" }}>🔥 Trending Movies</h2>
      <div
        style={{
          display: "flex",
          overflowX: "auto",
          gap: "20px",
          padding: "20px",
          whiteSpace: "nowrap",
        }}
      >
        {movies.map((movie) => (
          <div key={movie.id} style={{ display: "inline-block" }}>
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrendingMovies;
