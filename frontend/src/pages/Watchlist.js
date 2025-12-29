// src/pages/Watchlist.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Watchlist = () => {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingIds, setRemovingIds] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/watchlist/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await (res.headers.get("content-type")?.includes("application/json")
          ? res.json()
          : Promise.reject(new Error("Invalid JSON response")));

        if (!cancelled) setWatchlist(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load watchlist:", err);
        if (!cancelled) setWatchlist([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => (cancelled = true);
  }, []);

  const handleRemove = async (movieId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.alert("Please login to manage your watchlist.");
      navigate("/login");
      return;
    }

    const ok = window.confirm("Remove this movie from your watchlist?");
    if (!ok) return;

    const previous = [...watchlist];
    const updated = watchlist.filter((m) => m.id !== movieId);
    setWatchlist(updated);
    setRemovingIds((s) => [...s, movieId]);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/watchlist/remove/${movieId}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Remove failed");
    } catch (err) {
      console.error(err);
      setWatchlist(previous);
      window.alert("Could not remove movie. Try again.");
    } finally {
      setRemovingIds((s) => s.filter((i) => i !== movieId));
    }
  };

  if (loading) return <div style={{ color: "white", padding: 40 }}>Loading watchlist...</div>;

  return (
    <div style={{ background: "#111", minHeight: "100vh", padding: "40px 20px", color: "white" }}>
      
      {/* Back to Movies button */}
      <button
        onClick={() => navigate("/movies")}
        style={{
          background: "#2563eb",
          color: "white",
          padding: "8px 12px",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          marginBottom: 20,
        }}
      >
        ← Back to Movies
      </button>

      <h1>🎬 My Watchlist</h1>

      {watchlist.length === 0 ? (
        <p>No movies in your watchlist.</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
          {watchlist.map((movie) => {
            const poster =
              movie.poster?.startsWith("http")
                ? movie.poster
                : movie.poster
                ? `http://127.0.0.1:8000${movie.poster}`
                : "https://via.placeholder.com/180x250?text=No+Image";

            const isRemoving = removingIds.includes(movie.id);

            return (
              <div
                key={movie.id}
                style={{
                  width: 180,
                  background: "#1e1e1e",
                  padding: 10,
                  borderRadius: 10,
                  textAlign: "center",
                }}
              >
                <img
                  src={poster}
                  alt={movie.title}
                  style={{ width: "100%", height: 250, borderRadius: 10, objectFit: "cover", cursor: "pointer" }}
                  onClick={() => navigate(`/movies/${movie.id}/`)}
                />

                <p
                  style={{ marginTop: 10, cursor: "pointer", fontWeight: 600 }}
                  onClick={() => navigate(`/movies/${movie.id}/`)}
                >
                  {movie.title}
                </p>

                <button
                  onClick={() => navigate(`/movies/${movie.id}/`)}
                  style={{
                    background: "#2563eb",
                    padding: "8px 10px",
                    border: "none",
                    borderRadius: 6,
                    color: "white",
                    cursor: "pointer",
                    marginRight: 5,
                  }}
                >
                  View
                </button>

                <button
                  onClick={() => handleRemove(movie.id)}
                  disabled={isRemoving}
                  style={{
                    background: isRemoving ? "#777" : "#dc2626",
                    padding: "8px 10px",
                    border: "none",
                    borderRadius: 6,
                    color: "white",
                    cursor: isRemoving ? "not-allowed" : "pointer",
                  }}
                >
                  {isRemoving ? "Removing..." : "Remove"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
