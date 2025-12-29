// src/pages/MovieDetails.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "react-modal";

Modal.setAppElement("#root");

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch movie details
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    fetch(`http://127.0.0.1:8000/api/movies/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setMovie(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching movie:", err);
        setLoading(false);
      });
  }, [id, navigate]);

  // Check watchlist
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("http://127.0.0.1:8000/api/watchlist/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const exists = data.some((m) => m.id === Number(id));
        setInWatchlist(exists);
      })
      .catch((err) => console.error("Error checking watchlist:", err));
  }, [id]);

  // Fetch similar movies
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/similar/${id}/`)
      .then((res) => res.json())
      .then((data) => setSimilarMovies(data))
      .catch((err) => console.error("Error fetching similar movies:", err));
  }, [id]);

  if (loading)
    return (
      <p style={{ color: "white", textAlign: "center", marginTop: "50px" }}>
        Loading...
      </p>
    );
  if (!movie)
    return (
      <p style={{ color: "white", textAlign: "center", marginTop: "50px" }}>
        Movie not found.
      </p>
    );

  const {
    title = "Untitled",
    description = "No description available.",
    genre = "Unknown Genre",
    rating = "N/A",
    trailer_link,
    poster,
  } = movie;

  const posterUrl = poster
    ? poster.startsWith("http")
      ? poster
      : `http://127.0.0.1:8000${poster}`
    : null;

  // Toggle watchlist
  const toggleWatchlist = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    if (inWatchlist) {
      fetch(`http://127.0.0.1:8000/api/watchlist/remove/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          alert(data.message);
          setInWatchlist(false);
        })
        .catch((err) => console.error("Remove watchlist error:", err));
    } else {
      fetch(`http://127.0.0.1:8000/api/watchlist/add/${id}/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          alert(data.message);
          setInWatchlist(true);
        })
        .catch((err) => console.error("Add watchlist error:", err));
    }
  };

  // Helper: Convert YouTube link to embed
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return "";
    const videoIdMatch = url.match(
      /(?:\?v=|\/embed\/|\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return videoIdMatch
      ? `https://www.youtube.com/embed/${videoIdMatch[1]}`
      : url;
  };

  return (
    <div
      style={{
        background: "linear-gradient(to bottom, #1f1f1f, #121212)",
        minHeight: "100vh",
        color: "white",
        padding: "40px 20px",
      }}
    >
      {/* Back Button */}
      <div style={{ maxWidth: "900px", margin: "0 auto 30px" }}>
        <button
          onClick={() => navigate("/movies")}
          style={{
            backgroundColor: "#2563eb",
            padding: "10px 16px",
            borderRadius: "8px",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          ← Back to Movies
        </button>
      </div>

      {/* Main Movie Section */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "30px",
          maxWidth: "900px",
          margin: "0 auto",
          backgroundColor: "#1a1a1a",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.5)",
        }}
      >
        {/* Poster */}
        <div style={{ flex: "1", minWidth: "280px" }}>
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={title}
              style={{
                width: "100%",
                height: "420px",
                objectFit: "cover",
                borderRadius: "10px",
              }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "420px",
                backgroundColor: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#aaa",
                borderRadius: "10px",
              }}
            >
              No Poster Available
            </div>
          )}
        </div>

        {/* Details */}
        <div style={{ flex: "1.5", minWidth: "300px" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "10px" }}>{title}</h1>
          <p style={{ color: "#ccc", marginBottom: "15px" }}>{genre}</p>
          <p style={{ lineHeight: "1.6", marginBottom: "20px" }}>
            {description}
          </p>
          <p
            style={{
              color: "#facc15",
              fontWeight: "bold",
              fontSize: "1.1rem",
              marginBottom: "20px",
            }}
          >
            ⭐ Rating: {rating}/10
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
            {/* Trailer Button */}
            {trailer_link ? (
              <button
                onClick={() => setShowModal(true)}
                style={{
                  backgroundColor: "#2563eb",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                ▶ Watch Trailer
              </button>
            ) : (
              <p style={{ color: "#999" }}>No trailer</p>
            )}

            {/* Watchlist Button */}
            <button
              onClick={toggleWatchlist}
              style={{
                backgroundColor: inWatchlist ? "#dc2626" : "#eab308",
                padding: "10px 16px",
                borderRadius: "8px",
                color: inWatchlist ? "white" : "black",
                fontWeight: "bold",
                border: "none",
                cursor: "pointer",
              }}
            >
              {inWatchlist
                ? "❌ Remove from Watchlist"
                : "⭐ Add to Watchlist"}
            </button>
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      <Modal
        isOpen={showModal}
        onRequestClose={() => setShowModal(false)}
        contentLabel="Trailer"
        style={{
          content: {
            background: "#1a1a1a",
            borderRadius: "12px",
            maxWidth: "800px",
            margin: "auto",
            padding: "20px",
          },
        }}
      >
        <button
          onClick={() => setShowModal(false)}
          style={{
            background: "#dc2626",
            color: "#fff",
            border: "none",
            padding: "6px 12px",
            borderRadius: "6px",
            cursor: "pointer",
            marginBottom: "10px",
          }}
        >
          Close
        </button>

        {trailer_link && (
          <div style={{ position: "relative", paddingTop: "56.25%" }}>
            <iframe
              src={getYouTubeEmbedUrl(trailer_link)}
              title="Trailer"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                border: "none",
              }}
              allowFullScreen
            ></iframe>
          </div>
        )}
      </Modal>

      {/* Similar Movies */}
      <div style={{ maxWidth: "900px", margin: "40px auto 0" }}>
        <h2 style={{ marginBottom: "15px" }}>Similar Movies</h2>
        <div
          style={{
            display: "flex",
            gap: "20px",
            overflowX: "auto",
            paddingBottom: "10px",
          }}
        >
          {similarMovies.length ? (
            similarMovies.map((m) => (
              <div
                key={m.id}
                onClick={() => navigate(`/movies/${m.id}/`)}
                style={{ minWidth: "150px", cursor: "pointer" }}
              >
                <img
                  src={
                    m.poster && m.poster.startsWith("http")
                      ? m.poster
                      : m.poster
                      ? `http://127.0.0.1:8000${m.poster}`
                      : "https://via.placeholder.com/150x220?text=No+Image"
                  }
                  alt={m.title}
                  style={{
                    width: "150px",
                    height: "220px",
                    borderRadius: "10px",
                    objectFit: "cover",
                  }}
                />
                <p style={{ marginTop: "5px", textAlign: "center" }}>
                  {m.title}
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: "white" }}>No similar movies found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
