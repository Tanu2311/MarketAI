import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./auth.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const email = formData.email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/login", { ...formData, email });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      window.dispatchEvent(new Event("auth-change"));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>MarketAI</h1>
        <p className="auth-subtitle">Welcome back! Login to continue.</p>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email Address</label>
          <input id="login-email" type="email" autoComplete="email" name="email"
            placeholder="Enter your email" value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />

          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password"
            name="password" placeholder="Enter your password" value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />

          <div className="auth-forgot-row">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>
          <button type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        </form>
        <p className="auth-switch">Don't have an account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  );
}
