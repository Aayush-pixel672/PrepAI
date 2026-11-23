import { Link } from "react-router-dom";
import SplitFlapText from "../../../components/SplitFlapText";
import "../landing.scss";
import SoftAurora from "../../../components/SoftAurora";
import SpotlightCard from "../../../components/SpotlightCard";
import Scrollreveal from "../../../components/Scrollreveal";
import React, { useState, useEffect } from "react";
import StaggeredMenu from "../../../components/StaggeredMenu";
const Landing = () => {
  const [score, setScore] = useState(0);

  useEffect(() => {
    let start = null;
    const duration = 1800;
    const target = 85;

    const animate = (timestamp) => {
      if (!start) start = timestamp;

      const progress = Math.min((timestamp - start) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setScore(Math.round(easedProgress * target));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <main className="landing-page">
      {/* Navbar */}
      {/* Navbar */}
      <nav className="landing-navbar">
        <Link to="/" className="landing-logo">
          Prep<span>AI</span>
        </Link>

        <div className="desktop-nav">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>

          <Link to="/login" className="login-link">
            Login
          </Link>

          <Link to="/register" className="get-started-btn">
            Get Started
          </Link>
        </div>

        <div className="mobile-staggered-menu">
          <StaggeredMenu
            position="right"
            colors={["#161b22", "#252039"]}
            items={[
              { label: "Features", link: "#features" },
              { label: "How It Works", link: "#how-it-works" },
              { label: "Login", link: "/login" },
              { label: "Get Started", link: "/register" },
            ]}
            displaySocials={false}
            displayItemNumbering={true}
            menuButtonColor="#f8fafc"
            openMenuButtonColor="#f8fafc"
            accentColor="#ff2d78"
            changeMenuColorOnOpen={false}
            isFixed={false}
            closeOnClickAway={true}
          />
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-aurora">
          <SoftAurora
            speed={0.25}
            scale={1.3}
            brightness={1.3}
            color1="#ff2d78"
            color2="#9333ea"
            noiseFrequency={2.5}
            noiseAmplitude={1.3}
            bandHeight={0.55}
            bandSpread={1.1}
            octaveDecay={0.2}
            colorSpeed={0.5}
            spectrum={0.65}
            enableMouseInteraction={false}
            clickPulse={false}
            intro
            opacity={0.65}
          />
        </div>
        <div className="hero-content">
          <div className="hero-badge">AI POWERED INTERVIEW PREPARATION</div>

          <h1>
            Your Next Interview
            <span> Starts Here.</span>
          </h1>

          <p className="hero-description">
            Analyze your resume, discover skill gaps, and prepare for interviews
            with personalized AI-powered guidance.
          </p>

          <SplitFlapText
            words={["RESUME ANALYZED", "SKILLS MATCHED", "INTERVIEW READY"]}
            flipDuration={0.12}
            stagger={0.06}
            cycleDelay={2400}
            charset="alphanumeric"
            flipsPerChar={8}
            order="left"
            align="left"
            tileStyle="board"
            tileColor="#111827"
            textColor="#f8fafc"
            glare={0}
            depth={0.5}
            tileRadius={8}
            gap="clamp(2px, 1vw, 6px)"
            fontSize="clamp(14px, 4.8vw, 32px)"
            loop
            intro
          />

          <div className="hero-actions">
            <Link to="/register" className="hero-primary-btn">
              Get Started Free →
            </Link>

            <a href="#features" className="hero-secondary-btn">
              Explore Features
            </a>
          </div>

          <div className="hero-note">
            Build your skills. Prepare smarter. Get interview ready.
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="hero-preview">
          <div className="preview-window">
            <div className="preview-topbar">
              <div className="preview-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span>PREPAI DASHBOARD</span>
            </div>

            <div className="preview-content">
              <div className="preview-heading">
                <div>
                  <small>YOUR ANALYSIS</small>
                  <h3>Resume Overview</h3>
                </div>
                <span className="preview-status">Sample Preview</span>
              </div>

              <div className="preview-score-card">
                <div>
                  <small>RESUME MATCH SCORE</small>
                  <h2>
                    85<span>/100</span>
                  </h2>
                  <p>Illustrative sample score</p>
                </div>

                <div
                  className="preview-score-circle"
                  style={{ "--progress": `${score}%` }}
                >
                  <span>{score}%</span>
                </div>
              </div>

              <div className="preview-bottom-grid">
                <div className="preview-mini-card">
                  <small>SKILLS MATCHED</small>
                  <h3>12</h3>
                  <div className="preview-progress">
                    <span style={{ width: "75%" }}></span>
                  </div>
                </div>

                <div className="preview-mini-card">
                  <small>SKILL GAPS</small>
                  <h3>4</h3>
                  <div className="preview-progress purple">
                    <span style={{ width: "35%" }}></span>
                  </div>
                </div>
              </div>

              <div className="preview-roadmap">
                <div>
                  <span>PREPARATION ROADMAP</span>
                  <small>Sample tasks</small>
                </div>
                <span className="roadmap-indicator">3 / 5</span>
              </div>

              <div className="preview-task">
                <span className="task-check">✓</span>
                Resume analysis completed
              </div>

              <div className="preview-task">
                <span className="task-check">✓</span>
                Review technical questions
              </div>

              <div className="preview-task">
                <span className="task-pending"></span>
                Practice skill gaps
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features" id="features">
        <div className="features-heading">
          <span className="section-badge">WHAT YOU GET</span>

          <h2>
            Everything You Need to
            <span> Crack Your Next Interview</span>
          </h2>

          <p>
            From resume analysis to interview preparation, get everything you
            need in one place.
          </p>
        </div>

        <div className="features-grid">
          <SpotlightCard className="feature-card">
            <div className="feature-icon">📄</div>
            <h3>AI Resume Analysis</h3>
            <p>
              Analyze your resume with AI and understand how well it aligns with
              your target job requirements.
            </p>
          </SpotlightCard>

          <SpotlightCard className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Personalized Interview Questions</h3>
            <p>
              Get technical and behavioral interview questions tailored to your
              resume and job description.
            </p>
          </SpotlightCard>

          <SpotlightCard className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>Job Requirement Analysis</h3>
            <p>
              Identify required skills, experience, projects, education and
              preferred qualifications.
            </p>
          </SpotlightCard>

          <SpotlightCard className="feature-card">
            <div className="feature-icon">🗺️</div>
            <h3>Personalized Preparation Roadmap</h3>
            <p>
              Follow a day-wise preparation plan with tasks and track your
              completion progress.
            </p>
          </SpotlightCard>

          <SpotlightCard className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Match Score & Breakdown</h3>
            <p>
              Understand your resume-job match score through weighted scoring
              and category-wise analysis.
            </p>
          </SpotlightCard>

          <SpotlightCard className="feature-card">
            <div className="feature-icon">✨</div>
            <h3>Resume Improvement Suggestions</h3>
            <p>
              Discover missing skills and get actionable suggestions to improve
              your resume and projects.
            </p>
          </SpotlightCard>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="landing-how-it-works" id="how-it-works">
        <div className="how-it-works-heading">
          <span className="section-badge">SIMPLE PROCESS</span>

          <h2>
            How It <span>Works</span>
          </h2>

          <p>
            Your journey from resume analysis to interview preparation in three
            simple steps.
          </p>
        </div>

        <div className="steps-container">
          <Scrollreveal
            mode="enter"
            duration={1.1}
            stagger={0.12}
            baseOpacity={0}
            baseRotation={0}
            baseOffset={35}
            enableBlur={true}
            blurStrength={3}
          >
            <div className="process-step">
              <div className="step-number">01</div>
              <div className="step-icon">📄</div>
              <h3>Upload Your Resume</h3>
              <p>
                Upload your resume and provide the job description for your
                target role.
              </p>
            </div>
          </Scrollreveal>

          <Scrollreveal
            mode="enter"
            duration={1.1}
            stagger={0.12}
            baseOpacity={0}
            baseRotation={0}
            baseOffset={35}
            enableBlur={true}
            blurStrength={3}
          >
            <div className="process-step">
              <div className="step-number">02</div>
              <div className="step-icon">📄</div>
              <h3>Get AI Analysis</h3>
              <p>
                Get your resume analyzed, identify skill gaps, and receive
                personalized interview questions.
              </p>
            </div>
          </Scrollreveal>

          <Scrollreveal
            mode="enter"
            duration={1.1}
            stagger={0.12}
            baseOpacity={0}
            baseRotation={0}
            baseOffset={35}
            enableBlur={true}
            blurStrength={3}
          >
            <div className="process-step">
              <div className="step-number">03</div>
              <div className="step-icon">📄</div>
              <h3>Start Preparing</h3>

              <p>
                Follow your personalized preparation roadmap and track your
                progress towards interview readiness.
              </p>
            </div>
          </Scrollreveal>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="landing-cta">
        <div className="cta-content">
          <span className="section-badge">YOUR NEXT CHAPTER STARTS HERE</span>

          <h2>
            Ready to Crack Your
            <span> Next Interview?</span>
          </h2>

          <p>
            Turn your resume into a preparation strategy. Identify skill gaps,
            practice smarter, and move closer to your dream job.
          </p>

          <div className="cta-actions">
            <Link to="/register" className="cta-primary-btn">
              Get Started Free →
            </Link>

            <Link to="/login" className="cta-login-link">
              Already have an account? Login
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <Link to="/" className="landing-logo">
              Prep<span>AI</span>
            </Link>

            <p>
              Prepare smarter, identify skill gaps, and take the next step
              towards your dream career.
            </p>
          </div>

          <div className="footer-links">
            <h4>Explore</h4>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
          </div>

          <div className="footer-links">
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Get Started</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} PrepAI. All rights reserved.</p>
          <span>Built to help you prepare smarter.</span>
        </div>
      </footer>

      {/* More sections will be added here */}
    </main>
  );
};

export default Landing;
