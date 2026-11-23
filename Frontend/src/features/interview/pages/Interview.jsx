import React, { useState, useEffect, useRef } from "react";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview.js";
import { useNavigate, useParams } from "react-router";
import BlurText from "../../../components/BlurText.jsx";
const NAV_ITEMS = [
  {
    id: "technical",
    label: "Technical Questions",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: "behavioral",
    label: "Behavioral Questions",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: "roadmap",
    label: "Road Map",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="3 11 22 2 13 21 11 13 3 11" />
      </svg>
    ),
  },
  {
    id: "matchAnalysis",
    label: "Requirement Analysis",
    icon: "✓",
  },
  {
    id: "scoreBreakdown",
    label: "Score Breakdown",
    icon: "📊",
  },

  {
    id: "resumeImprovement",
    label: "Resume Improvement",
    icon: "✨",
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────
const QuestionCard = ({ item, index }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="q-card">
      <button
        type="button"
        className="q-card__header"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={`question-panel-${index}`}
      >
        <span className="q-card__index">Q{index + 1}</span>
        <p className="q-card__question">{item.question}</p>
        <span
          className={`q-card__chevron ${open ? "q-card__chevron--open" : ""}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="q-card__body" id={`question-panel-${index}`}>
          <div className="q-card__section">
            <span className="q-card__tag q-card__tag--intention">
              Intention
            </span>
            <p>{item.intention}</p>
          </div>
          <div className="q-card__section">
            <span className="q-card__tag q-card__tag--answer">
              Model Answer
            </span>
            <p>{item.answer}</p>
          </div>
        </div>
      )}
    </div>
  );
};

const RoadMapDay = ({ day, completedTasks, onToggleTask }) => {
  const totalTasks = day.tasks.length;

  const completedCount = day.tasks.filter((_, index) =>
    completedTasks.includes(`day-${day.day}-task-${index}`),
  ).length;

  const progress = totalTasks
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  return (
    <div className="roadmap-day">
      <div className="roadmap-day__header">
        <span className="roadmap-day__badge">Day {day.day}</span>

        <h3 className="roadmap-day__focus">{day.focusArea || day.focus}</h3>

        <span className="roadmap-day__count">
          {completedCount}/{totalTasks} completed
        </span>
      </div>

      <div className="roadmap-day__progress">
        <div
          className="roadmap-day__progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="roadmap-day__tasks">
        {day.tasks.map((task, index) => {
          const taskId = `day-${day.day}-task-${index}`;
          const isCompleted = completedTasks.includes(taskId);

          return (
            <li
              key={taskId}
              className={
                isCompleted
                  ? "roadmap-task roadmap-task--completed"
                  : "roadmap-task"
              }
            >
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={() => onToggleTask(taskId)}
                className="roadmap-task__checkbox"
              />

              <span>{task}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const REQUIREMENT_CATEGORIES = [
  { key: "requiredSkills", label: "Required Skills" },
  { key: "experience", label: "Experience" },
  { key: "projects", label: "Projects" },
  { key: "education", label: "Education" },
  { key: "preferredSkills", label: "Preferred Skills" },
];

const RequirementCard = ({ category, items = [] }) => (
  <section className="requirement-section">
    <div className="content-header">
      <h2>{category.label}</h2>
      <span className="content-header__count">{items.length} requirements</span>
    </div>

    {items.length === 0 ? (
      <p className="requirement-empty">
        No requirements available in this category.
      </p>
    ) : (
      <div className="requirement-list">
        {items.map((item, index) => {
          const status = (item.status || "not evidenced")
            .toLowerCase()
            .replace(/\s+/g, "-");

          return (
            <article
              className="requirement-card"
              key={`${category.key}-${index}`}
            >
              <div className="requirement-card__top">
                <h3>{item.requirement || "Unnamed requirement"}</h3>
                <span
                  className={`requirement-status requirement-status--${status}`}
                >
                  {item.status || "Not evidenced"}
                </span>
              </div>

              <p className="requirement-card__evidence">
                <strong>Resume evidence:</strong>{" "}
                {item.resumeEvidence?.trim() ||
                  "No supporting evidence provided."}
              </p>
            </article>
          );
        })}
      </div>
    )}
  </section>
);

const ScoreBreakdown = ({ breakdown }) => {
  if (!breakdown || Object.keys(breakdown).length === 0) {
    return (
      <p className="requirement-empty">
        Score breakdown is not available for this report.
      </p>
    );
  }

  return (
    <div className="score-breakdown-list">
      {Object.entries(breakdown).map(([key, item]) => {
        if (!item || typeof item !== "object") return null;

        const label = key
          .replace(/([A-Z])/g, " $1")
          .replace(/[_-]/g, " ")
          .replace(/^./, (char) => char.toUpperCase());

        const score = Number(item.score);
        const weight = Number(item.weight);
        const contribution = Number(item.contribution);

        return (
          <article className="score-breakdown-card" key={key}>
            <div className="score-breakdown-card__top">
              <h3>{label}</h3>
              <span>{Number.isFinite(score) ? `${score}%` : "N/A"}</span>
            </div>

            <div className="score-breakdown__track">
              <div
                className="score-breakdown__fill"
                style={{
                  width: `${
                    Number.isFinite(score)
                      ? Math.max(0, Math.min(100, score))
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="score-breakdown-card__details">
              <span>
                Weight: {Number.isFinite(weight) ? `${weight}%` : "N/A"}
              </span>
              <span>
                Contribution:{" "}
                {Number.isFinite(contribution)
                  ? contribution.toFixed(2)
                  : "N/A"}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
};

const ResumeImprovement = ({ suggestions = [] }) => {
  const categoryLabels = {
    missing_skill: "Missing Skill",
    resume_bullet: "Resume Bullet",
    project_improvement: "Project Improvement",
    action_item: "Action Item",
  };

  if (suggestions.length === 0) {
    return (
      <p className="requirement-empty">
        No resume improvement suggestions available for this report.
      </p>
    );
  }

  return (
    <div className="resume-improvement-list">
      {suggestions.map((item, index) => (
        <article
          className="resume-improvement-card"
          key={`${item.category}-${index}`}
        >
          <div className="resume-improvement-card__top">
            <span className="resume-improvement-card__category">
              {categoryLabels[item.category] || item.category}
            </span>

            <span
              className={`resume-improvement-card__priority resume-improvement-card__priority--${item.priority}`}
            >
              {item.priority} priority
            </span>
          </div>

          <h3>{item.title}</h3>
          <p>{item.explanation}</p>

          {item.suggestedText?.trim() && (
            <div className="resume-improvement-card__suggestion">
              <strong>Suggested text</strong>
              <p>{item.suggestedText}</p>
            </div>
          )}
        </article>
      ))}
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const Interview = () => {
  const [activeNav, setActiveNav] = useState("technical");
  const { interviewId } = useParams();
  const {
    report,
    getReportById,
    loading,
    getResumePdf,
    downloadingResume,
    updateCompletedTasks,
  } = useInterview();
  const [completedTasks, setCompletedTasks] = useState([]);
  const completedTasksRef = useRef([]);
  const persistedTasksRef = useRef([]);
  const saveQueueRef = useRef(Promise.resolve());

  useEffect(() => {
    const savedTasks = report?.completedTasks || [];

    completedTasksRef.current = savedTasks;
    persistedTasksRef.current = savedTasks;
    setCompletedTasks(savedTasks);
  }, [report?._id]);

  const handleToggleTask = (taskId) => {
    const previousTasks = completedTasksRef.current;

    const nextTasks = previousTasks.includes(taskId)
      ? previousTasks.filter((id) => id !== taskId)
      : [...previousTasks, taskId];

    completedTasksRef.current = nextTasks;
    setCompletedTasks(nextTasks);

    saveQueueRef.current = saveQueueRef.current.then(async () => {
      const success = await updateCompletedTasks(interviewId, nextTasks);

      if (success) {
        persistedTasksRef.current = nextTasks;
      } else if (completedTasksRef.current === nextTasks) {
        completedTasksRef.current = persistedTasksRef.current;
        setCompletedTasks(persistedTasksRef.current);
      }
    });
  };

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId]);

  if (loading || !report) {
    return (
      <main className="loading-screen">
        <div className="loading-content">
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
            <span>✦</span>
          </div>
          <BlurText
            text="Preparing Your Interview Report"
            effect="blur"
            animateBy="words"
            direction="top"
            staggerFrom="start"
            trigger="load"
            delay={150}
            stepDuration={0.35}
            blur={10}
            distance={40}
            className="loading-title"
          />

          <p className="loading-subtitle">
            Loading your personalized interview strategy...
          </p>
        </div>
      </main>
    );
  }
  const technicalQuestions = report.technicalQuestions || [];
  const behavioralQuestions = report.behavioralQuestions || [];
  const skillGaps = report.skillGaps || [];
  const preparationPlan = report.preparationPlan || [];

  const allTaskIds = preparationPlan.flatMap((day) =>
    day.tasks.map((_, index) => `day-${day.day}-task-${index}`),
  );

  const totalTasks = allTaskIds.length;

  const completedCount = allTaskIds.filter((taskId) =>
    completedTasks.includes(taskId),
  ).length;

  const overallProgress = totalTasks
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  const matchAnalysis = report.matchAnalysis || {};

  const scoreCoverage = Number(report.scoreCoverage);

  const hasScoreCoverage = Number.isFinite(scoreCoverage);
  const scoreColor =
    report.matchScore >= 80
      ? "score--high"
      : report.matchScore >= 60
        ? "score--mid"
        : "score--low";
  const matchLabel =
    report.matchScore >= 80
      ? "Excellent match for this role"
      : report.matchScore >= 60
        ? "Good match for this role"
        : report.matchScore >= 40
          ? "Partial match for this role"
          : "Low match for this role";

  const matchLabelColor =
    report.matchScore >= 80
      ? "match-excellent"
      : report.matchScore >= 60
        ? "match-good"
        : report.matchScore >= 40
          ? "match-partial"
          : "match-low";
  return (
    <div className="interview-page">
      <div className="interview-layout">
        {/* ── Left Nav ── */}
        <nav className="interview-nav">
          <div className="nav-content">
            <p className="interview-nav__label">Sections</p>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`interview-nav__item ${activeNav === item.id ? "interview-nav__item--active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                <span className="interview-nav__icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => getResumePdf(interviewId)}
            disabled={downloadingResume}
            className="button primary-button"
          >
            <svg
              height={"0.8rem"}
              style={{ marginRight: "0.8rem" }}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M10.6144 17.7956 11.492 15.7854C12.2731 13.9966 13.6789 12.5726 15.4325 11.7942L17.8482 10.7219C18.6162 10.381 18.6162 9.26368 17.8482 8.92277L15.5079 7.88394C13.7092 7.08552 12.2782 5.60881 11.5105 3.75894L10.6215 1.61673C10.2916.821765 9.19319.821767 8.8633 1.61673L7.97427 3.75892C7.20657 5.60881 5.77553 7.08552 3.97685 7.88394L1.63658 8.92277C.868537 9.26368.868536 10.381 1.63658 10.7219L4.0523 11.7942C5.80589 12.5726 7.21171 13.9966 7.99275 15.7854L8.8704 17.7956C9.20776 18.5682 10.277 18.5682 10.6144 17.7956ZM19.4014 22.6899 19.6482 22.1242C20.0882 21.1156 20.8807 20.3125 21.8695 19.8732L22.6299 19.5353C23.0412 19.3526 23.0412 18.7549 22.6299 18.5722L21.9121 18.2532C20.8978 17.8026 20.0911 16.9698 19.6586 15.9269L19.4052 15.3156C19.2285 14.8896 18.6395 14.8896 18.4628 15.3156L18.2094 15.9269C17.777 16.9698 16.9703 17.8026 15.956 18.2532L15.2381 18.5722C14.8269 18.7549 14.8269 19.3526 15.2381 19.5353L15.9985 19.8732C16.9874 20.3125 17.7798 21.1156 18.2198 22.1242L18.4667 22.6899C18.6473 23.104 19.2207 23.104 19.4014 22.6899Z"></path>
            </svg>
            {downloadingResume ? (
              <span className="download-loading">
                <span className="download-spinner"></span>
                Downloading Resume...
              </span>
            ) : (
              "Download Resume"
            )}
          </button>
        </nav>

        <div className="interview-divider" />

        {/* ── Center Content ── */}
        <main className="interview-content">
          {activeNav === "technical" && (
            <section>
              <div className="content-header">
                <h2>Technical Questions</h2>
                <span className="content-header__count">
                  {technicalQuestions.length} questions
                </span>
              </div>
              <div className="q-list">
                {technicalQuestions.map((q, i) => (
                  <QuestionCard key={i} item={q} index={i} />
                ))}
              </div>
            </section>
          )}

          {activeNav === "behavioral" && (
            <section>
              <div className="content-header">
                <h2>Behavioral Questions</h2>
                <span className="content-header__count">
                  {behavioralQuestions.length} questions
                </span>
              </div>
              <div className="q-list">
                {behavioralQuestions.map((q, i) => (
                  <QuestionCard key={i} item={q} index={i} />
                ))}
              </div>
            </section>
          )}

          {activeNav === "roadmap" && (
            <section>
              <div className="content-header">
                <h2>Preparation Road Map</h2>
                <span className="content-header__count">
                  {preparationPlan.length}-day plan
                </span>
              </div>

              <div className="roadmap-overall-progress">
                <div className="roadmap-overall-progress__header">
                  <h3>Overall Progress</h3>
                  <span>{overallProgress}%</span>
                </div>

                <div className="roadmap-overall-progress__bar">
                  <div
                    className="roadmap-overall-progress__fill"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>

                <p>
                  {completedCount} of {totalTasks} tasks completed
                </p>
              </div>

              <div className="roadmap-list">
                {preparationPlan.map((day) => (
                  <RoadMapDay
                    key={day.day}
                    day={day}
                    completedTasks={completedTasks}
                    onToggleTask={handleToggleTask}
                  />
                ))}
              </div>
            </section>
          )}
          {activeNav === "matchAnalysis" && (
            <section>
              <div className="content-header">
                <h2>Requirement Analysis</h2>
                <span className="content-header__count">
                  Resume vs Job Description
                </span>
              </div>

              {REQUIREMENT_CATEGORIES.map((category) => (
                <RequirementCard
                  key={category.key}
                  category={category}
                  items={matchAnalysis[category.key] || []}
                />
              ))}
            </section>
          )}

          {activeNav === "scoreBreakdown" && (
            <section>
              <div className="content-header">
                <h2>Match Score Breakdown</h2>
                <span className="content-header__count">
                  Overall: {report.matchScore}%
                </span>
              </div>

              <ScoreBreakdown breakdown={report.scoreBreakdown} />
            </section>
          )}

          {activeNav === "resumeImprovement" && (
            <section>
              <div className="content-header">
                <h2>Resume Improvement</h2>
                <span className="content-header__count">
                  {(report.resumeImprovementSuggestions || []).length}{" "}
                  suggestions
                </span>
              </div>

              <ResumeImprovement
                suggestions={report.resumeImprovementSuggestions || []}
              />
            </section>
          )}
        </main>

        <div className="interview-divider" />

        {/* ── Right Sidebar ── */}
        <aside className="interview-sidebar">
          {/* Match Score */}
          <div className="match-score">
            <p className="match-score__label">Match Score</p>
            <div className={`match-score__ring ${scoreColor}`}>
              <span className="match-score__value">{report.matchScore}</span>
              <span className="match-score__pct">%</span>
            </div>
            <p className={`match-score__sub ${matchLabelColor}`}>
              {matchLabel}
            </p>
          </div>

          <div className="sidebar-divider" />

          {/* Skill Gaps */}
          <div className="skill-gaps">
            <p className="skill-gaps__label">Skill Gaps</p>
            <div className="skill-gaps__list">
              {skillGaps.map((gap, i) => (
                <span
                  key={i}
                  className={`skill-tag skill-tag--${gap.severity}`}
                >
                  {gap.skill}
                </span>
              ))}
            </div>
          </div>
          <div className="sidebar-divider" />

          <div className="score-coverage">
            <p className="skill-gaps__label">Score Coverage</p>

            {hasScoreCoverage ? (
              <>
                <div className="score-coverage__value">{scoreCoverage}%</div>

                <div className="score-breakdown__track">
                  <div
                    className="score-breakdown__fill"
                    style={{
                      width: `${Math.max(0, Math.min(100, scoreCoverage))}%`,
                    }}
                  />
                </div>
              </>
            ) : (
              <p className="requirement-empty">
                Coverage data is not available.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Interview;
