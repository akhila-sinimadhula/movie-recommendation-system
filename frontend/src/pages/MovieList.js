import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MovieCard from "../components/MovieCard";

const MovieList = () => {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredMovies, setFilteredMovies] = useState([]);
  const username = localStorage.getItem("username");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    fetch("http://127.0.0.1:8000/api/movies/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setMovies(data);
        setFilteredMovies(data);
      })
      .catch((error) => console.error("Error fetching movies:", error));
  }, []);

  useEffect(() => {
    const filtered = movies.filter((movie) =>
      movie.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredMovies(filtered);
  }, [searchQuery, movies]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "/login";
  };

  const trendingMovies = filteredMovies
    .sort((a, b) => b.view_count - a.view_count)
    .slice(0, 8);

  const mainMovies = filteredMovies.filter(
    (movie) => !trendingMovies.some((trend) => trend.id === movie.id)
  );

  const highlightText = (text, query) => {
    if (!query) return text;
    const regex = new RegExp(`(${query})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <span key={i} style={{ backgroundColor: "yellow" }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const noMoviesFound = filteredMovies.length === 0;

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", padding: "30px" }}>

      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#1e3a8a",
          color: "white",
          padding: "15px 30px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <h2>🎬 Welcome, {username || "Guest"}!</h2>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Search bar */}
          <input
            type="text"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: "5px",
              border: "1px solid #ccc",
              fontSize: "14px",
              color: "#000",
              outline: "none",
            }}
          />

          {/* ⭐ WATCHLIST BUTTON */}
          <button
            onClick={() => navigate("/watchlist")}
            style={{
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "5px",
              padding: "8px 16px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            ⭐ Watchlist
          </button>


          {/* Logout button */}
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              borderRadius: "5px",
              padding: "8px 16px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            Logout
          </button>
          <button
  onClick={() => navigate("/profile")}
  style={{
    backgroundColor: "#06b6d4",
    color: "white",
    border: "none",
    borderRadius: "5px",
    padding: "8px 12px",
    cursor: "pointer",
    fontWeight: "600",
    marginRight: "8px"
  }}
>
  Profile
</button>

        </div>
      </div>

      {/* No Movies */}
      {noMoviesFound ? (
        <h2 style={{ textAlign: "center", color: "black" }}>No movies found.</h2>
      ) : (
        <>
          {/* Trending Section */}
          {trendingMovies.length > 0 && (
            <>
              <h2 style={{ textAlign: "center", color: "black", marginBottom: "20px" }}>
                🔥 Trending Movies
              </h2>

              <div
                style={{
                  display: "flex",
                  overflowX: "auto",
                  gap: "20px",
                  padding: "20px",
                  whiteSpace: "nowrap",
                }}
              >
                {trendingMovies.map((movie) => (
                  <div key={movie.id} style={{ display: "inline-block" }}>
                    <MovieCard
                      movie={{
                        ...movie,
                        title: highlightText(movie.title, searchQuery),
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Movie Posters */}
          {mainMovies.length > 0 && (
            <>
              <h1 style={{ textAlign: "center", color: "black", marginTop: "40px" }}>
                Movie Posters
              </h1>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: "20px",
                  marginTop: "30px",
                }}
              >
                {mainMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={{
                      ...movie,
                      title: highlightText(movie.title, searchQuery),
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default MovieList;
