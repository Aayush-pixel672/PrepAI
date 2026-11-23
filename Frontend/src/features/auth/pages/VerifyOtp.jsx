
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";
import ElectricBorder from "../../../components/ElectricBorder";
const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const { loading, handleVerifyOtp, handleResendOtp } = useAuth();

  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [resendLoading, setResendLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Redirect if email is missing
  useEffect(() => {
    if (!email) {
      navigate("/register", { replace: true });
    }
  }, [email, navigate]);

  // 60-second countdown
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Verify OTP
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const success = await handleVerifyOtp({ email, otp });

    if (success) {
      navigate("/home");
    } else {
      setError("Invalid or expired OTP. Please try again.");
    }
  };

  // Resend OTP
  const handleResend = async () => {
    if (timer > 0 || resendLoading) return;

    setError("");
    setMessage("");
    setResendLoading(true);

    const result = await handleResendOtp({ email });

    if (result.success) {
      setMessage(result.message);
      setOtp("");
      setTimer(60);
    } else {
      setError(result.message);
    }

    setResendLoading(false);
  };

  if (!email) return null;

  return (
    <main className="verify-otp-page">
      <ElectricBorder
        color = "#ff2d78"
        speed = {1}
        chaos = {0.12}
        borderRadius = {20}
      >
      <section className="verify-otp-card">

        <Link to="/" className="auth-logo">
          Prep<span>AI</span>
        </Link>

        <div className="verify-otp-heading">
          <div className="verify-otp-icon">✉</div>

          <span className="auth-eyebrow">EMAIL VERIFICATION</span>

          <h1>Verify Your Email</h1>

          <p>
            We've sent a 6-digit verification code to
            <strong> {email}</strong>
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="otp">Enter Verification Code</label>

            <input
              type="text"
              id="otp"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
            />
          </div>

          <button
            type="submit"
            className="button primary-button"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify Email →"}
          </button>
        </form>

        {message && <p className="otp-success">{message}</p>}
        {error && <p className="otp-error">{error}</p>}

        <div className="otp-resend">
          <p>Didn't receive the code?</p>

          <button
            type="button"
            onClick={handleResend}
            disabled={timer > 0 || resendLoading}
          >
            {resendLoading
              ? "Sending..."
              : timer > 0
                ? `Resend OTP in ${timer}s`
                : "Resend OTP"}
          </button>
        </div>

        <Link to="/register" className="back-home-link">
          ← Back to Register
        </Link>

      </section>
      </ElectricBorder>
    </main>
  );
};

export default VerifyOtp;
