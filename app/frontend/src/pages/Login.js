import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import API from "../api";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post(`${API}/auth/login`, {
        username,
        password,
      });

      const user = res.data.user;

      onLogin(user);

      if (user.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/trip-builder");
      }
    } catch (err) {
      setError("Login failed. Please try again.");
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>TripSense</h1>
      <p>Plan your perfect journey</p>

      <h2>Welcome Back</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>Username</label><br />
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Password</label><br />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit">Sign In</button>
      </form>

      <p>
        Don't have an account? <Link to="/register">Create one</Link>
      </p>

      <p>Demo Admin: admin / admin123</p>
    </div>
  );
}

export default Login;
