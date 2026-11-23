const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    intention: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
  },
  { _id: false },
);

const skillGapSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },
  },
  { _id: false },
);

const preparationPlanSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true,
  },
  focus: {
    type: String,
    required: true,
  },
  tasks: [
    {
      type: String,
      required: true,
    },
  ],
});

const requirementSchema = new mongoose.Schema(
  {
    requirement: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["matched", "partial", "missing", "not evidenced"],
      required: true,
    },
    resumeEvidence: {
      type: String,
      default: "",
    },
  },
  { _id: false },
);

const matchAnalysisSchema = new mongoose.Schema(
  {
    requiredSkills: [requirementSchema],
    experience: [requirementSchema],
    projects: [requirementSchema],
    education: [requirementSchema],
    preferredSkills: [requirementSchema],
  },
  { _id: false },
);

const scoreBreakdownSchema = new mongoose.Schema(
  {
    weight: Number,
    score: {
      type: Number,
      default: null,
    },
    contribution: {
      type: Number,
      default: null,
    },
  },
  { _id: false },
);

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
    },
    jobDescription: {
      type: String,
      required: true,
    },
    resume: String,
    selfDescription: String,
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    matchAnalysis: {
      type: matchAnalysisSchema,
      default: undefined,
    },

    scoreBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    },

    scoreCoverage: {
      type: Number,
      min: 0,
      max: 100,
    },
    technicalQuestions: [questionSchema],
    behavioralQuestions: [questionSchema],
    skillGaps: [skillGapSchema],
    preparationPlan: [preparationPlanSchema],
    completedTasks: {
      type: [String],
      default: [],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    resumeImprovementSuggestions: {
      type: [
        {
          category: {
            type: String,
            enum: [
              "missing_skill",
              "resume_bullet",
              "project_improvement",
              "action_item",
            ],
            required: true,
          },
          priority: {
            type: String,
            enum: ["high", "medium", "low"],
            required: true,
          },
          title: {
            type: String,
            required: true,
          },
          explanation: {
            type: String,
            required: true,
          },
          suggestedText: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const interviewReportModel = mongoose.model("InterviewReport", reportSchema);

module.exports = interviewReportModel;
