// src/pages/EditUsername.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const EditUsername = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState(""); // This will hold the input value
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token") || localStorage.getItem("access");

  // Fetch current username when component loads
  useEffect(() => {
    if (!token) return;

    fetch("http://127.0.0.1:8000/api/profile/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();
        setUsername(data.username); // Set current username in the input field
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSave = async () => {
    setMessage("");
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/edit-profile/", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username: username.trim() }),
      });

      const contentType = res.headers.get("content-type");
      let data = {};
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      }

      if (res.ok) {
        setMessage("Username updated successfully!");
        setTimeout(() => navigate("/profile"), 1000);
      } else {
        setError(data.error || "Error updating username");
      }
    } catch (err) {
      setError("Network error: " + err.message);
    }
  };

  const handleCancel = () => {
    navigate("/profile");
  };

  if (loading) return <div style={{ color: "white", padding: "40px" }}>Loading...</div>;

  return (
    <div style={{ color: "white", padding: "40px", minHeight: "100vh", background: "#111" }}>
      <div style={{ maxWidth: 500, margin: "0 auto", background: "#1e1e1e", padding: 24, borderRadius: 12 }}>
        <h2>Edit Username</h2>

        <div style={{ marginTop: 16 }}>
          <label>Username:</label>
          <input
            type="text"
            value={username} // current username is shown here
            onChange={(e) => setUsername(e.target.value)}
            style={{
              width: "100%",
              padding: 8,
              marginTop: 6,
              borderRadius: 6,
              border: "1px solid #333",
              backgroundColor: "#1e1e1e", // match card background
              color: "#fff", // make text white so it's visible
            }}
          />
        </div>

        {message && <p style={{ marginTop: 12, color: "#4ade80" }}>{message}</p>}
        {error && <p style={{ marginTop: 12, color: "#f87171" }}>{error}</p>}

        <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
          <button
            onClick={handleSave}
            style={{ flex: 1, padding: "8px 0", backgroundColor: "#2563eb", color: "white", borderRadius: 8, border: "none" }}
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            style={{ flex: 1, padding: "8px 0", backgroundColor: "#6b7280", color: "white", borderRadius: 8, border: "none" }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditUsername;
