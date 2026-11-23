import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../auth.form.scss";
import { useAuth } from "../hooks/useAuth";
import SoftAurora from "../../../components/SoftAurora";
const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await handleLogin({ email, password });

    if (success) {
      navigate("/home");
    }
  };

  if (loading) {
    return (
      <main className="auth-loading">
        <h2>Preparing your workspace...</h2>
      </main>
    );
  }

  return (
    <main className="login-page">
      <SoftAurora
        className="login-aurora"
        color1="#ff2d78"
        color2="#a855f7"
        speed={0.45}
        scale={1.2}
        brightness={1.5}
        opacity={0.85}
        noiseFrequency={2.2}
        noiseAmplitude={1.5}
        bandHeight={0.5}
        bandSpread={0.4}
        octaveDecay={0.3}
        layerOffset={1.8}
        colorSpeed={0.7}
        spectrum={0.65}
        tilt={-5}
        enableMouseInteraction={false}
        intro={true}
      />

      <section className="login-brand-panel">
        <Link to="/" className="auth-logo">
          Prep<span>AI</span>
        </Link>

        <div className="login-brand-content">
          <span className="auth-eyebrow">YOUR AI INTERVIEW PARTNER</span>

          <h1>
            Prepare Smarter.
            <br />
            <span>Interview Better.</span>
          </h1>

          <p>
            Turn your resume into a preparation strategy. Identify skill gaps,
            practice smarter, and move closer to your dream job.
          </p>

          <div className="login-brand-footer">
            Built for your next big opportunity.
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-card">
          <div className="login-form-heading">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Login to PrepAI</h2>
            <p>Continue your interview preparation journey.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="button primary-button login-submit"
              disabled={loading}
            >
              Login to Account <span>→</span>
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <Link to="/" className="back-home-link">
            ← Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Login;
