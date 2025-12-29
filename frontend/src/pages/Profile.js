// src/pages/Profile.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token") || localStorage.getItem("access");
    if (!token) {
      setLoading(false);
      return;
    }

    fetch("http://127.0.0.1:8000/api/profile/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("access");
          navigate("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) setProfile(data);
      })
      .catch((err) => console.error("Profile fetch error:", err))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const uploadPhoto = async () => {
    if (!file) {
      alert("Select an image first");
      return;
    }
    const token = localStorage.getItem("token") || localStorage.getItem("access");
    if (!token) {
      navigate("/login");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("profile_pic", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/profile/upload-photo/", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }, // DO NOT set Content-Type
        body: formData,
      });

      const data = await (res.headers.get("content-type")?.includes("application/json")
        ? res.json()
        : Promise.reject(new Error("Invalid JSON response")));

      if (!res.ok) throw new Error(data?.error || "Upload failed");

      // update local profile with new URL returned by backend
      setProfile((p) => ({ ...p, profile_pic: data.profile_pic }));
      setFile(null);
      alert(data.message || "Uploaded");
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div style={{ color: "white", padding: 40 }}>Loading profile...</div>;

  if (!profile)
    return (
      <div style={{ color: "white", padding: 40 }}>
        <p>You must be logged in to view profile.</p>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </div>
    );

  return (
    <div style={{ color: "white", padding: 40, minHeight: "100vh", background: "#111" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", background: "#1e1e1e", padding: 24, borderRadius: 12 }}>
        <h1>User Profile</h1>
        <p style={{ color: "#aaa" }}>Account details and watchlist summary</p>

        <div style={{ display: "flex", gap: 20, alignItems: "center", marginTop: 16 }}>
          <div>
            {profile.profile_pic ? (
              <img src={profile.profile_pic} alt="profile" style={{ width: 140, height: 140, borderRadius: 8, objectFit: "cover" }} />
            ) : (
              <div style={{ width: 140, height: 140, borderRadius: 8, background: "#333", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa" }}>
                No Photo
              </div>
            )}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 8 }}>
              <strong>Username:</strong>
              <div style={{ marginTop: 6 }}>{profile.username}</div>
            </div>

            <div style={{ marginBottom: 8 }}>
              <strong>Watchlist count:</strong>
              <div style={{ marginTop: 6 }}>{profile.watchlist_count}</div>
            </div>

            <div style={{ marginBottom: 8 }}>
              <strong>Last login:</strong>
              <div style={{ marginTop: 6 }}>{profile.last_login ? new Date(profile.last_login).toLocaleString() : "Never"}</div>
            </div>
          </div>
        </div>

        {/* Upload */}
        <div style={{ marginTop: 18, display: "flex", gap: 12, alignItems: "center" }}>
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <button onClick={uploadPhoto} disabled={uploading} style={{ background: "#eab308", border: "none", padding: "8px 12px", borderRadius: 6, cursor: "pointer" }}>
            {uploading ? "Uploading..." : "Upload Photo"}
          </button>

          <button onClick={() => navigate("/profile/edit")} style={{ background: "#2563eb", color: "white", padding: "8px 12px", border: "none", borderRadius: 6 }}>
            Edit Profile
          </button>

          <button onClick={() => navigate("/profile/change-password")} style={{ background: "#0ea5a4", color: "white", padding: "8px 12px", border: "none", borderRadius: 6 }}>
            Change Password
          </button>

          <button onClick={() => navigate("/movies")} style={{ background: "#6b7280", color: "white", padding: "8px 12px", border: "none", borderRadius: 6 }}>
            Back to Movies
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;

