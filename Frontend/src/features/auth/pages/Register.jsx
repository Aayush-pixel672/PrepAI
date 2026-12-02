import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import FloatingLines from "../../../components/FloatingLines";
import "../auth.form.scss";
const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { loading, handleRegister } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const success = await handleRegister({
      username,
      email,
      password,
    });

    if (success) {
      navigate("/home");
    }
  };

  if (loading) {
    return (
      <main className="auth-loading">
        <h2>Creating your account...</h2>
      </main>
    );
  }

  return (
    <main className="register-page">
      <FloatingLines
        className="register-floating-lines"
        linesGradient={["#ff2d78", "#a855f7", "#ffffff"]}
        enabledWaves={["top", "middle", "bottom"]}
        lineCount={12}
        lineDistance={6}
        animationSpeed={0.65}
        amplitude={1.2}
        lineWidth={1.3}
        glow={1.8}
        brightness={1.5}
        interactive={false}
        parallax={false}
        clickSwirl={false}
        intro={true}
        mixBlendMode="screen"
        opacity={1}
      />

      <section className="register-brand-panel">
        <Link to="/" className="auth-logo">
          Prep<span>AI</span>
        </Link>

        <div className="register-brand-content">
          <span className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>

          <h1>
            Turn Your Potential
            <br />
            Into Your <span>Next Opportunity.</span>
          </h1>

          <p>
            Build your profile, understand your strengths, improve your resume
            and prepare confidently for your next interview.
          </p>

          <div className="register-feature-list">
            <div>
              <span>01</span>
              <p>AI-powered Resume Analysis</p>
            </div>
            <div>
              <span>02</span>
              <p>Personalized Skill Gap Insights</p>
            </div>
            <div>
              <span>03</span>
              <p>Smarter Interview Preparation</p>
            </div>
          </div>
        </div>

        <div className="register-brand-footer">
          Your next opportunity begins with preparation.
        </div>
      </section>

      <section className="register-form-panel">
        <div className="register-form-card">
          <div className="register-form-heading">
            <span className="auth-eyebrow">GET STARTED FOR FREE</span>
            <h2>Create Your Account</h2>
            <p>Join PrepAI and start your interview preparation journey.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="username">Full Name</label>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Enter your full name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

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
                  placeholder="Create a password"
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
              className="button primary-button register-submit"
              disabled={loading}
            >
              Create Account <span>→</span>
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Login</Link>
          </p>

          <Link to="/" className="back-home-link">
            ← Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Register;
