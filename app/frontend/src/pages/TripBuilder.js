import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function TripBuilder({ user }) {
  const navigate = useNavigate();

  // 🔐 AUTH GUARD
  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  // ⛔ Prevent render crash
  if (!user) {
    return null;
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Trip Builder</h1>
      <p>Welcome, <strong>{user.username}</strong> 👋</p>

      <p>This is where trip planning UI will live.</p>
    </div>
  );
}

export default TripBuilder;
