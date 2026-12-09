import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./auth.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runRequest = async (action) => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    setEmail(cleanEmail);
    runRequest(async () => {
      const response = await api.post("/auth/forgot-password", { email: cleanEmail });
      setMessage(response.data.message);
      setStep(2);
    });
  };

  const verifyOtp = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit OTP sent to your email.");
      return;
    }
    runRequest(async () => {
      const response = await api.post("/auth/verify-reset-otp", { email, otp });
      setResetToken(response.data.resetToken);
      setMessage("Email OTP verified. Create your new password.");
      setStep(3);
    });
  };

  const resetPassword = (e) => {
    e.preventDefault();
    if (!PASSWORD_REGEX.test(password)) {
      setError("Password must be 8+ characters and include uppercase, lowercase, number and special character.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    runRequest(async () => {
      const response = await api.post("/auth/reset-password", { resetToken, password });
      setMessage(response.data.message);
      setStep(4);
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>MarketAI</h1>
        <p className="auth-subtitle">Reset your password securely</p>

        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-success">{message}</div>}

        {step === 1 && (
          <form onSubmit={sendOtp}>
            <label htmlFor="forgot-email">Registered email address</label>
            <input id="forgot-email" type="email" autoComplete="email"
              placeholder="Enter your registered email" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
            <button type="submit" disabled={loading}>{loading ? "Sending OTP..." : "Send OTP"}</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={verifyOtp}>
            <label htmlFor="reset-otp">6-digit OTP</label>
            <input id="reset-otp" inputMode="numeric" autoComplete="one-time-code"
              maxLength={6} placeholder="Enter OTP" value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} required />
            <button type="submit" disabled={loading}>{loading ? "Verifying..." : "Verify OTP"}</button>
            <button type="button" className="auth-secondary-button" disabled={loading}
              onClick={() => { setStep(1); setOtp(""); setMessage(""); }}>
              Change email
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={resetPassword}>
            <label htmlFor="new-password">New password</label>
            <input id="new-password" type="password" autoComplete="new-password"
              placeholder="Create a strong password" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
            <label htmlFor="confirm-password">Confirm new password</label>
            <input id="confirm-password" type="password" autoComplete="new-password"
              placeholder="Re-enter new password" value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)} required />
            <div className="password-hint">
              8+ characters with uppercase, lowercase, number and special character.
            </div>
            <button type="submit" disabled={loading}>{loading ? "Updating password..." : "Reset Password"}</button>
          </form>
        )}

        {step === 4 && (
          <button type="button" onClick={() => navigate("/login", { replace: true })}>
            Go to Login
          </button>
        )}

        {step !== 4 && <p className="auth-switch"><Link to="/login">Back to Login</Link></p>}
      </div>
    </div>
  );
}
