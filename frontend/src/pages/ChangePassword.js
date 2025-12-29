// src/pages/ChangePassword.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ChangePassword = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = async () => {
    if (!current || !newPass) return alert("Fill fields");
    if (newPass !== confirm) return alert("Passwords do not match");

    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    setSaving(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/profile/change-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ current_password: current, new_password: newPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      alert(data.message || "Password changed");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  // common style for inputs
  const inputStyle = {
    width: "100%",
    padding: 8,
    marginTop: 8,
    borderRadius: 6,
    border: "1px solid #333",
    backgroundColor: "#1e1e1e", // dark background
    color: "#fff",               // white text
  };

  return (
    <div style={{ color: "white", padding: 40, minHeight: "100vh", background: "#111" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", background: "#1e1e1e", padding: 20, borderRadius: 8 }}>
        <h2>Change Password</h2>

        <label>Current password</label>
        <input
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          style={inputStyle}
        />

        <label style={{ marginTop: 12 }}>New password</label>
        <input
          type="password"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          style={inputStyle}
        />

        <label style={{ marginTop: 12 }}>Confirm new password</label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          style={inputStyle}
        />

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button
            onClick={handleChange}
            disabled={saving}
            style={{ background: "#0ea5a4", color: "white", padding: "8px 12px", borderRadius: 6 }}
          >
            {saving ? "Saving..." : "Change Password"}
          </button>
          <button
            onClick={() => navigate("/profile")}
            style={{ background: "#6b7280", color: "white", padding: "8px 12px", borderRadius: 6 }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
