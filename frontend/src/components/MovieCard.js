import React from "react";
import { Link } from "react-router-dom";

const MovieCard = ({ movie }) => {
  return (
    <div
      style={{
        width: "200px",
        textAlign: "center",
        backgroundColor: "white",
        borderRadius: "10px",
        padding: "10px",
        boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
        transition: "transform 0.2s ease",
      }}
    >
      <Link
        to={`/movies/${movie.id}`}
        style={{ textDecoration: "none", color: "black" }}
      >
        {movie.poster ? (
          <img
            src={
              movie.poster.startsWith("http")
                ? movie.poster
                : `http://127.0.0.1:8000${movie.poster}`
            }
            alt={movie.title}
            style={{
              width: "100%",
              height: "300px",
              objectFit: "cover",
              borderRadius: "10px",
              marginBottom: "10px",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "300px",
              backgroundColor: "#ddd",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#555",
              fontSize: "14px",
            }}
          >
            No Poster
          </div>
        )}
        <h3 style={{ marginTop: "5px", fontSize: "16px", fontWeight: "bold" }}>
          {movie.title}
        </h3>
      </Link>
    </div>
  );
};

export default MovieCard;
