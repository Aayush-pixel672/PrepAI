const { calculateMatchScore } = require("./matchScore.service");
const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");
const puppeteer = require("puppeteer");
if (!process.env.GOOGLE_GENAI_API_KEY) {
  throw new Error("Missing GOOGLE_GENAI_API_KEY environment variable.");
}
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry temporary Gemini errors
async function generateWithRetry(request, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await request();
    } catch (error) {
      const status = Number(
        error.status ??
          error.code ??
          error.error?.code ??
          error.response?.status,
      );

      const retryableStatuses = [429, 500, 502, 503, 504];

      if (!retryableStatuses.includes(status) || attempt === maxAttempts) {
        throw error;
      }

      console.log(
        `Gemini request failed (${status}). Retry ${attempt}/${maxAttempts}...`,
      );

      await sleep(attempt * 2000);
    }
  }

  throw new Error("Gemini request failed after retries.");
}

const requirementSchema = z.object({
  requirement: z.string(),
  status: z.enum(["matched", "partial", "missing", "not evidenced"]),
  resumeEvidence: z.string(),
});
const evidenceVerificationSchema = z.object({
  category: z.enum([
    "requiredSkills",
    "experience",
    "projects",
    "education",
    "preferredSkills",
  ]),
  requirement: z.string(),
  status: z.enum(["matched", "partial", "missing", "not evidenced"]),
  verifiedEvidence: z.string(),
});

const evidenceVerificationResponseSchema = z.array(evidenceVerificationSchema);

const matchAnalysisSchema = z.object({
  requiredSkills: z.array(requirementSchema),
  experience: z.array(requirementSchema),
  projects: z.array(requirementSchema),
  education: z.array(requirementSchema),
  preferredSkills: z.array(requirementSchema),
});

// Interview report schema: keep this structure compatible with Interview.jsx
const interviewReportSchema = z.object({
  title: z.string(),
  matchScore: z.number().min(0).max(100),
  matchAnalysis: matchAnalysisSchema,
  scoreBreakdown: z.record(
    z.string(),
    z.object({
      weight: z.number(),
      score: z.number().nullable(),
      contribution: z.number().nullable(),
    }),
  ),

  scoreCoverage: z.number().min(0).max(100),
  resumeImprovementSuggestions: z.array(
    z.object({
      category: z.enum([
        "missing_skill",
        "resume_bullet",
        "project_improvement",
        "action_item",
      ]),
      priority: z.enum(["high", "medium", "low"]),
      title: z.string(),
      explanation: z.string(),
      suggestedText: z.string(),
    }),
  ),
  technicalQuestions: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answer: z.string(),
    }),
  ),

  behavioralQuestions: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answer: z.string(),
    }),
  ),

  skillGaps: z.array(
    z.object({
      skill: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    }),
  ),

  preparationPlan: z.array(
    z.object({
      day: z.number(),
      focus: z.string(),
      tasks: z.array(z.string()),
    }),
  ),
});

const interviewGenerationJsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },

    matchAnalysis: {
      type: "object",
      properties: {
        requiredSkills: {
          type: "array",
          items: { $ref: "#/$defs/requirement" },
        },
        experience: {
          type: "array",
          items: { $ref: "#/$defs/requirement" },
        },
        projects: {
          type: "array",
          items: { $ref: "#/$defs/requirement" },
        },
        education: {
          type: "array",
          items: { $ref: "#/$defs/requirement" },
        },
        preferredSkills: {
          type: "array",
          items: { $ref: "#/$defs/requirement" },
        },
      },
      required: [
        "requiredSkills",
        "experience",
        "projects",
        "education",
        "preferredSkills",
      ],
      additionalProperties: false,
    },

    technicalQuestions: {
      type: "array",
      items: { $ref: "#/$defs/question" },
    },

    behavioralQuestions: {
      type: "array",
      items: { $ref: "#/$defs/question" },
    },

    skillGaps: {
      type: "array",
      items: { $ref: "#/$defs/skillGap" },
    },

    preparationPlan: {
      type: "array",
      items: { $ref: "#/$defs/preparationDay" },
    },
    resumeImprovementSuggestions: {
      type: "array",
      items: { $ref: "#/$defs/resumeImprovementSuggestion" },
    },
  },

  required: [
    "title",
    "matchAnalysis",
    "technicalQuestions",
    "behavioralQuestions",
    "skillGaps",
    "preparationPlan",
    "resumeImprovementSuggestions",
  ],

  additionalProperties: false,

  $defs: {
    requirement: {
      type: "object",
      properties: {
        requirement: { type: "string" },
        status: {
          type: "string",
          enum: ["matched", "partial", "missing", "not evidenced"],
        },
        resumeEvidence: { type: "string" },
      },
      required: ["requirement", "status", "resumeEvidence"],
      additionalProperties: false,
    },

    question: {
      type: "object",
      properties: {
        question: { type: "string" },
        intention: { type: "string" },
        answer: { type: "string" },
      },
      required: ["question", "intention", "answer"],
      additionalProperties: false,
    },

    skillGap: {
      type: "object",
      properties: {
        skill: { type: "string" },
        severity: {
          type: "string",
          enum: ["low", "medium", "high"],
        },
      },
      required: ["skill", "severity"],
      additionalProperties: false,
    },

    preparationDay: {
      type: "object",
      properties: {
        day: { type: "integer" },
        focus: { type: "string" },
        tasks: {
          type: "array",
          items: { type: "string" },
        },
      },
      required: ["day", "focus", "tasks"],
      additionalProperties: false,
    },
    resumeImprovementSuggestion: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: [
            "missing_skill",
            "resume_bullet",
            "project_improvement",
            "action_item",
          ],
        },
        priority: {
          type: "string",
          enum: ["high", "medium", "low"],
        },
        title: { type: "string" },
        explanation: { type: "string" },
        suggestedText: { type: "string" },
      },
      required: [
        "category",
        "priority",
        "title",
        "explanation",
        "suggestedText",
      ],
      additionalProperties: false,
    },
  },
};

// Resume PDF schema
const resumePdfSchema = z.object({
  html: z.string(),
});

function toText(value) {
  if (typeof value === "string") return value.trim();
  if (value == null) return "";
  return String(value);
}

function extractJobTitle(jobDescription = "") {
  const lines = jobDescription
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) return "Interview Preparation";

  const titleLine = lines.find((line) =>
    /^(job title|position|role)\s*:/i.test(line),
  );

  const title = (titleLine || lines[0])
    .replace(/^(job title|position|role)\s*:\s*/i, "")
    .trim();

  return title.length <= 100 ? title : "Interview Preparation";
}

function toQuestionObjects(questions = []) {
  if (!Array.isArray(questions)) return [];

  return questions
    .map((item) => {
      if (typeof item === "string") {
        return {
          question: item.trim(),
          intention: "Evaluate relevant knowledge and problem-solving.",
          answer:
            "Prepare a structured answer using accurate concepts and examples from your actual experience.",
        };
      }

      if (item && typeof item === "object") {
        return {
          question: toText(item.question),
          intention:
            toText(item.intention) ||
            "Evaluate relevant knowledge and problem-solving.",
          answer:
            toText(item.answer) ||
            "Prepare a structured answer using accurate concepts and examples from your actual experience.",
        };
      }

      return null;
    })
    .filter((item) => item && item.question);
}

function toSkillGaps(rawGaps = [], weaknesses = []) {
  const items = [
    ...(Array.isArray(rawGaps) ? rawGaps : []),
    ...(Array.isArray(weaknesses) ? weaknesses : []),
  ];

  const seen = new Set();

  return items
    .map((item) => {
      const skill =
        typeof item === "string"
          ? item.trim()
          : toText(item?.skill || item?.area || item?.weakness);

      if (!skill) return null;

      const severityValue = toText(item?.severity).toLowerCase();

      return {
        skill,
        severity: ["low", "medium", "high"].includes(severityValue)
          ? severityValue
          : "medium",
      };
    })
    .filter((item) => {
      if (!item) return false;

      const key = item.skill.toLowerCase();
      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    });
}

function createPreparationPlan(skillGaps = []) {
  const focusAreas = [
    "Review core concepts required for the target role",
    "Practice technical fundamentals",
    "Solve role-specific coding and problem-solving questions",
    "Review projects and technical decisions",
    "Practice behavioral interview questions",
    "Revise identified skill gaps",
    "Complete a mock interview and review mistakes",
  ];

  return focusAreas.map((focus, index) => ({
    day: index + 1,
    focus,
    tasks: [
      index === 5 && skillGaps.length
        ? `Revise these identified gaps: ${skillGaps
            .slice(0, 3)
            .map((item) => item.skill)
            .join(", ")}`
        : `Study and make notes on ${focus.toLowerCase()}.`,
      "Practice relevant questions and review your answers.",
    ],
  }));
}

function createFallbackTechnicalQuestions(title) {
  return [
    `What are the core technical concepts required for a ${title} role?`,
    "Explain how you would approach a complex technical problem.",
    "How do you debug a problem that is difficult to reproduce?",
    "How would you evaluate the performance of your solution?",
    "Describe the trade-offs involved in choosing a technical approach.",
  ].map((question) => ({
    question,
    intention: "Assess technical understanding and problem-solving.",
    answer:
      "Prepare a role-specific answer using correct technical concepts and examples from your actual experience.",
  }));
}

function createFallbackBehavioralQuestions() {
  return [
    {
      question: "Tell me about a challenging project you worked on.",
      intention: "Evaluate ownership and problem-solving.",
      answer:
        "Describe the real situation, your responsibility, the actions you took, and the result.",
    },
    {
      question: "Describe a time you had to learn something quickly.",
      intention: "Evaluate adaptability and learning ability.",
      answer:
        "Explain what you needed to learn, how you approached it, and the outcome.",
    },
    {
      question: "How do you handle feedback or mistakes?",
      intention: "Evaluate accountability and growth.",
      answer:
        "Give a genuine example of feedback or a mistake and explain what you changed.",
    },
    {
      question: "Why are you a good fit for this role?",
      intention: "Evaluate communication and role alignment.",
      answer:
        "Connect your verified skills and projects to the job requirements.",
    },
  ];
}

function normalizeInterviewReport(raw, jobDescription = "") {
  const title =
    toText(raw.title) ||
    toText(raw.targetJobTitle) ||
    extractJobTitle(jobDescription);

  const technicalQuestions = toQuestionObjects(
    raw.technicalQuestions || raw.interview_questions || [],
  );

  const behavioralQuestions = toQuestionObjects(
    raw.behavioralQuestions || raw.behavioral_questions || [],
  );

  const skillGaps = toSkillGaps(raw.skillGaps, raw.weaknesses);
  const resumeImprovementSuggestions = Array.isArray(
    raw.resumeImprovementSuggestions,
  )
    ? raw.resumeImprovementSuggestions.map((item) => ({
        category: toText(item.category),
        priority: toText(item.priority),
        title: toText(item.title),
        explanation: toText(item.explanation),
        suggestedText: toText(item.suggestedText),
      }))
    : [];
  const categories = [
    "requiredSkills",
    "experience",
    "projects",
    "education",
    "preferredSkills",
  ];

  const matchAnalysis =
    raw.matchAnalysis &&
    typeof raw.matchAnalysis === "object" &&
    !Array.isArray(raw.matchAnalysis)
      ? Object.fromEntries(
          categories.map((category) => {
            const items = raw.matchAnalysis[category];

            if (!Array.isArray(items)) {
              throw new Error(`Invalid matchAnalysis category: ${category}`);
            }

            const validItems = items.every(
              (item) =>
                item &&
                typeof item === "object" &&
                typeof item.requirement === "string" &&
                item.requirement.trim() !== "" &&
                ["matched", "partial", "missing", "not evidenced"].includes(
                  item.status,
                ) &&
                typeof item.resumeEvidence === "string",
            );

            if (!validItems) {
              throw new Error(
                `Invalid requirement objects in category: ${category}`,
              );
            }

            return [category, items];
          }),
        )
      : null;

  if (!matchAnalysis) {
    throw new Error(
      "Gemini returned an invalid matchAnalysis object. Please retry.",
    );
  }

  const scoreResult = calculateMatchScore(matchAnalysis);
  console.log("DEBUG scoreResult:", scoreResult);
  console.log("DEBUG breakdown:", scoreResult?.breakdown);
  console.log("DEBUG coverage:", scoreResult?.coverage);
  console.log("SCORE RESULT:", scoreResult);
  console.log("NORMALIZED REPORT FIELDS:", {
    scoreBreakdown: scoreResult.breakdown,
    scoreCoverage: scoreResult.coverage,
  });

  if (scoreResult.matchScore === null) {
    throw new Error(
      "Unable to calculate match score because no assessable requirements were returned. Please retry.",
    );
  }

  const matchScore = scoreResult.matchScore;

  const plan = Array.isArray(raw.preparationPlan)
    ? raw.preparationPlan
    : Array.isArray(raw.preparation_plan)
      ? raw.preparation_plan
      : [];

  return {
    title,
    matchScore,
    matchAnalysis,
    scoreBreakdown: scoreResult.breakdown,
    scoreCoverage: scoreResult.coverage,

    technicalQuestions:
      technicalQuestions.length > 0
        ? technicalQuestions
        : createFallbackTechnicalQuestions(title),

    behavioralQuestions:
      behavioralQuestions.length > 0
        ? behavioralQuestions
        : createFallbackBehavioralQuestions(),

    skillGaps,
    resumeImprovementSuggestions,
    preparationPlan:
      plan.length > 0
        ? plan.map((day, index) => ({
            day: Number(day.day) || index + 1,
            focus:
              toText(day.focus || day.focusArea) ||
              "Role-specific interview preparation",
            tasks: Array.isArray(day.tasks)
              ? day.tasks.map(toText).filter(Boolean)
              : [toText(day.tasks)].filter(Boolean),
          }))
        : createPreparationPlan(skillGaps),
  };
}
function validateSelfDescription(selfDescription) {
  if (!selfDescription || typeof selfDescription !== "string") {
    return {
      valid: false,
      message: "Please provide a valid self-description.",
    };
  }

  const text = selfDescription.trim();

  if (text.length < 40) {
    return {
      valid: false,
      message:
        "Please provide a more detailed self-description (at least 40 characters).",
    };
  }

  const letters = text.match(/[a-zA-Z]/g) || [];
  const letterRatio = letters.length / text.length;

  if (letterRatio < 0.6) {
    return {
      valid: false,
      message:
        "Invalid self-description. Please enter meaningful information about yourself.",
    };
  }

  const words = text.match(/[a-zA-Z]{2,}/g) || [];

  if (words.length < 6) {
    return {
      valid: false,
      message: "Self-description must contain at least 6 meaningful words.",
    };
  }

  const uniqueWords = new Set(words.map((word) => word.toLowerCase()));

  if (uniqueWords.size < 5) {
    return {
      valid: false,
      message:
        "Please avoid repeated or random words in your self-description.",
    };
  }

  return {
    valid: true,
  };
}
function validateJobDescription(jobDescription) {
  if (!jobDescription || typeof jobDescription !== "string") {
    return {
      valid: false,
      message: "Job description is required.",
    };
  }

  const text = jobDescription.trim();

  // Minimum length check
  if (text.length < 40) {
    return {
      valid: false,
      message:
        "Please enter a complete job description (at least 40 characters).",
    };
  }

  // Remove spaces and check meaningful character ratio
  const letters = text.match(/[a-zA-Z]/g) || [];
  const letterRatio = letters.length / text.length;

  if (letterRatio < 0.6) {
    return {
      valid: false,
      message: "Please enter a valid job description, not random characters.",
    };
  }

  // Check meaningful words
  const words = text.match(/[a-zA-Z]{2,}/g) || [];

  if (words.length < 6) {
    return {
      valid: false,
      message: "Job description must contain meaningful words.",
    };
  }

  // Check job-related context
  const jobKeywords =
    /\b(job|role|position|developer|engineer|manager|designer|analyst|intern|experience|skills|qualification|responsibilities|requirements|candidate|team|work|employment|software|development|design|marketing|sales|finance|education|degree|knowledge|proficiency|project|salary|hiring|recruitment|backend|frontend|fullstack|technical)\b/i;

  if (!jobKeywords.test(text)) {
    return {
      valid: false,
      message:
        "Please enter a job-related description with role, skills, or responsibilities.",
    };
  }

  return {
    valid: true,
  };
}

async function verifyMatchAnalysis({ matchAnalysis, resume, selfDescription }) {
  const requirements = Object.entries(matchAnalysis).flatMap(
    ([category, items]) =>
      items.map((item) => ({
        category,
        requirement: item.requirement,
      })),
  );

  if (requirements.length === 0) {
    return [];
  }

  const prompt = `
You are an evidence verification system for a recruitment platform.

Your task is to independently verify job requirements against
the candidate's actual resume and self-description.

IMPORTANT RULES:

1. Verify every supplied requirement individually.
2. Use ONLY the supplied candidate information as evidence.
3. Never trust previously generated AI assessments.
4. Do not assume a skill exists just because it is required.
5. matched: Direct and sufficient evidence exists.
6. partial: Some relevant evidence exists, but it is incomplete.
7. missing: The candidate information clearly does not contain
   the required qualification or skill.
8. not evidenced: There is insufficient information to verify it.
9. verifiedEvidence must be an EXACT quotation copied from
   the candidate's resume or self-description.
10. Never invent or paraphrase evidence.
11. For missing or not evidenced requirements, use an empty
    verifiedEvidence string.
12. Return exactly one verification for every supplied requirement.
13. Preserve the original category and requirement.
14. Return JSON only.

CANDIDATE RESUME:
${resume || "Not provided"}

CANDIDATE SELF-DESCRIPTION:
${selfDescription || "Not provided"}

REQUIREMENTS TO VERIFY:
${JSON.stringify(requirements, null, 2)}
`;

  const response = await generateWithRetry(() =>
    ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: zodToJsonSchema(evidenceVerificationResponseSchema),
      },
    }),
  );

  if (!response.text) {
    throw new Error("Gemini returned an empty evidence verification response.");
  }

  let parsedResponse;

  try {
    parsedResponse = JSON.parse(response.text);
    if (Array.isArray(parsedResponse)) {
      parsedResponse = parsedResponse.map(
        ({ verificationStatus, ...item }) => ({
          ...item,
          status: item.status ?? verificationStatus,
        }),
      );
    }
  } catch (error) {
    throw new Error("Gemini returned invalid evidence verification JSON.");
  }

  const validationResult =
    evidenceVerificationResponseSchema.safeParse(parsedResponse);

  if (!validationResult.success) {
    console.log(
      "EVIDENCE VERIFICATION VALIDATION ERROR:",
      JSON.stringify(validationResult.error.issues, null, 2),
    );

    console.log("GEMINI RESPONSE:", JSON.stringify(parsedResponse, null, 2));

    throw new Error("Gemini evidence verification does not match the schema.");
  }

  return validationResult.data;
}

function applyVerifiedMatchAnalysis({
  matchAnalysis,
  verifications,
  resume,
  selfDescription,
}) {
  const candidateText = `${resume || ""} ${selfDescription || ""}`
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  const categories = [
    "requiredSkills",
    "experience",
    "projects",
    "education",
    "preferredSkills",
  ];

  return Object.fromEntries(
    categories.map((category) => {
      const verifiedItems = matchAnalysis[category].map((item) => {
        const verification = verifications.find(
          (entry) =>
            entry.category === category &&
            entry.requirement === item.requirement,
        );

        if (!verification) {
          return {
            ...item,
            status: "not evidenced",
            resumeEvidence: "",
          };
        }

        const evidence = verification.verifiedEvidence
          .toLowerCase()
          .replace(/\s+/g, " ")
          .trim();

        const evidenceExists =
          evidence.length > 0 && candidateText.includes(evidence);

        if (!evidenceExists) {
          return {
            ...item,
            status:
              verification.status === "missing" ? "missing" : "not evidenced",
            resumeEvidence: "",
          };
        }

        if (!["matched", "partial"].includes(verification.status)) {
          return {
            ...item,
            status: verification.status,
            resumeEvidence: evidence,
          };
        }

        return {
          ...item,
          status: verification.status,
          resumeEvidence: verification.verifiedEvidence,
        };
      });

      return [category, verifiedItems];
    }),
  );
}

// Generate the interview report
async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  const hasResume = Boolean(resume?.trim());
  const hasSelfDescription = Boolean(selfDescription?.trim());

  if (!hasResume && !hasSelfDescription) {
    const error = new Error(
      "Please upload your resume or provide a self-description to generate an interview report.",
    );

    error.statusCode = 400;
    throw error;
  }
  // Validate self-description only when provided
  if (selfDescription && selfDescription.trim()) {
    const selfDescriptionValidation = validateSelfDescription(selfDescription);

    if (!selfDescriptionValidation.valid) {
      const error = new Error(
        "Please provide a valid self-description with meaningful information about your skills, experience, and projects. Random or unrelated text is not accepted.",
      );

      error.statusCode = 400;
      throw error;
    }
  }
  const jdValidation = validateJobDescription(jobDescription);

  if (!jdValidation.valid) {
    const error = new Error(
      "please provide a valid job description with at least 40 characters, meaningful words, and job-related context.",
    );
    error.statusCode = 400;
    throw error;
  }

  const prompt = `
You are an expert technical recruiter and interview preparation coach.

Analyze the candidate's resume and self-description against the target job description.

Return ONLY valid JSON matching the exact response schema.

Requirements:
1. Identify the actual target job title.
2. Do not generate matchScore. The backend calculates it.
3. Generate 5 to 8 role-specific technical questions.
4. Generate 4 to 6 behavioral questions.
5. Each question must contain question, intention, and answer.
6. Identify relevant skill gaps and assign low, medium, or high severity.
7. Create a practical 7-day preparation plan.
8. Each plan entry must contain day, focus, and tasks.
9. Include every required field, even when information is limited.
10. Do not return alternative field names such as interview_questions.
11. Do not invent qualifications, projects, or experience.
12. Return JSON only, without Markdown code fences.
13. Generate matchAnalysis with these five arrays:
    requiredSkills, experience, projects, education, preferredSkills.

14. Each requirement must contain:
    requirement, status, resumeEvidence.

15. status must be exactly one of:
    matched, partial, missing, not evidenced.

16. Use "matched" only when the supplied resume or self-description
    clearly supports the requirement.

17. Use "partial" when only some aspects are supported.

18. Use "missing" when the requirement is not found in the supplied
    candidate information.

19. Use "not evidenced" when there is insufficient information
    to make a reliable assessment.

20. Keep resumeEvidence factual. Do not invent skills, qualifications,
    experience, projects, or achievements.

21. Separate mandatory requirements from preferred requirements.
    Do not put the same requirement into multiple categories.

22. Return an empty array for a category when the job description
    contains no identifiable requirements for that category.
23. Generate 4 to 6 resume improvement suggestions.
24. Every suggestion must contain:
    category, priority, title, explanation, suggestedText.
25. category must be one of:
    missing_skill, resume_bullet, project_improvement, action_item.
26. priority must be high, medium, or low.
27. For missing skills, identify skills required by the job description
    that are not supported by the candidate's information. Recommend
    learning them; never claim the candidate already has them.
28. For resume_bullet suggestions, improve wording only when supported
    by actual resume content. Do not invent metrics or achievements.
29. For project_improvement suggestions, recommend concrete improvements
    to existing projects or clearly label ideas as future enhancements.
30. For action_item suggestions, provide specific, practical next steps.
31. If information is insufficient to rewrite a bullet accurately,
    explain what details the candidate should provide instead.
32. Use an empty string for suggestedText when no safe rewrite applies.
33. Return all suggestions in the resumeImprovementSuggestions array.

CANDIDATE RESUME:
${resume || "Not provided"}

CANDIDATE SELF-DESCRIPTION:
${selfDescription || "Not provided"}

TARGET JOB DESCRIPTION:
${jobDescription}
IMPORTANT: matchAnalysis MUST be a JSON OBJECT, NOT an array.

Use this exact structure and replace the example values with
real requirements extracted from the supplied job description
and evidence from the candidate's resume:

"matchAnalysis": {
  "requiredSkills": [
    {
      "requirement": "Node.js",
      "status": "matched",
      "resumeEvidence": "Node.js is listed in the candidate's skills section."
    }
  ],
  "experience": [
    {
      "requirement": "Relevant backend development experience",
      "status": "not evidenced",
      "resumeEvidence": "The supplied information does not establish the duration of relevant experience."
    }
  ],
  "projects": [],
  "education": [],
  "preferredSkills": []
}

Every item must be an object with exactly these fields:
requirement, status, resumeEvidence.

Allowed status values:
matched, partial, missing, not evidenced.

Do not return category names as array items.
Do not return matchAnalysisDetails, analysis, or matchAnalysisContent.
Do not invent candidate evidence.

The backend calculates matchScore. Do not calculate or estimate it.
Return matchAnalysis as an object containing exactly these categories:
requiredSkills, experience, projects, education, preferredSkills.

Each category must be an array of objects containing:
requirement, status, resumeEvidence.

Allowed status values:
matched, partial, missing, not evidenced.

Do not flatten nested objects.
Do not return category names as strings.
Return empty arrays for categories without identifiable requirements.
`;

  const response = await generateWithRetry(() =>
    ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: interviewGenerationJsonSchema,
      },
    }),
  );

  if (!response.text) {
    throw new Error("Gemini returned an empty interview report.");
  }

  let parsedReport;

  try {
    parsedReport = JSON.parse(response.text);
  } catch (error) {
    console.error("Invalid Gemini JSON:", response.text);
    throw new Error("Gemini returned invalid JSON.");
  }

  console.log("Raw Gemini report:", JSON.stringify(parsedReport, null, 2));

  // Validate Gemini's original match analysis
  const matchAnalysisValidation = matchAnalysisSchema.safeParse(
    parsedReport.matchAnalysis,
  );

  if (!matchAnalysisValidation.success) {
    throw new Error("Invalid match analysis received from Gemini.");
  }

  // Independently verify requirements using actual candidate information
  const verifications = await verifyMatchAnalysis({
    matchAnalysis: matchAnalysisValidation.data,
    resume,
    selfDescription,
  });

  const expectedCount = Object.values(matchAnalysisValidation.data).reduce(
    (total, items) => total + items.length,
    0,
  );

  const verifiedKeys = new Set(
    verifications.map((item) => `${item.category}:${item.requirement}`),
  );

  if (
    verifications.length !== expectedCount ||
    verifiedKeys.size !== expectedCount
  ) {
    throw new Error(
      "Unable to verify all job requirements. Please retry report generation.",
    );
  }

  // Replace AI-generated statuses with verified statuses
  parsedReport.matchAnalysis = applyVerifiedMatchAnalysis({
    matchAnalysis: matchAnalysisValidation.data,
    verifications,
    resume,
    selfDescription,
  });

  console.log(
    "VERIFIED MATCH ANALYSIS:",
    JSON.stringify(parsedReport.matchAnalysis, null, 2),
  );

  const normalizedReport = normalizeInterviewReport(
    parsedReport,
    jobDescription,
  );

  const validationResult = interviewReportSchema.safeParse(normalizedReport);

  if (!validationResult.success) {
    console.error(
      "Invalid normalized report:",
      JSON.stringify(validationResult.error.format(), null, 2),
    );

    throw new Error("Normalized interview report does not match the schema.");
  }

  const report = validationResult.data;

  console.log("Generated interview report:", {
    title: report.title,
    matchScore: report.matchScore,
    technicalQuestions: report.technicalQuestions.length,
    behavioralQuestions: report.behavioralQuestions.length,
    skillGaps: report.skillGaps.length,
    preparationPlan: report.preparationPlan.length,
  });

  return report;
}

// Convert HTML to PDF and always close the browser
async function generatePdfFromHtml(htmlContent) {
  let browser;

  try {
    browser = await puppeteer.launch();
    const page = await browser.newPage();

    await page.setContent(htmlContent, {
      waitUntil: "networkidle0",
    });

    return await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        bottom: "20mm",
        left: "15mm",
        right: "15mm",
      },
    });
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Generate resume HTML and convert it to PDF
async function generateResumePdf({ resume, selfDescription, jobDescription }) {
  const prompt = `
You are an expert resume writer.

Create a professional, ATS-friendly HTML resume using the supplied information.

Return ONLY valid JSON matching this exact structure:
{
  "html": "<!DOCTYPE html><html><head><title>Resume</title></head><body><h1>Resume</h1></body></html>"
}

Requirements:
1. The html field must contain a complete HTML document.
2. Use professional styling suitable for printing on A4 pages.
3. Preserve the candidate's actual qualifications, projects, skills, and experience.
4. Do not invent personal details, achievements, or experience.
5. Tailor the resume to the target role without adding unsupported claims.
6. Return JSON only, without Markdown code fences.

CANDIDATE RESUME:
${resume || "Not provided"}

CANDIDATE SELF-DESCRIPTION:
${selfDescription || "Not provided"}

TARGET JOB DESCRIPTION:
${jobDescription || "Not provided"}
`;

  const response = await generateWithRetry(() =>
    ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: zodToJsonSchema(resumePdfSchema),
      },
    }),
  );

  if (!response.text) {
    throw new Error("Gemini returned an empty resume response.");
  }

  let jsonContent;

  try {
    jsonContent = JSON.parse(response.text);
  } catch (error) {
    console.error("Invalid resume JSON:", response.text);
    throw new Error("Gemini returned invalid resume JSON.");
  }

  const validationResult = resumePdfSchema.safeParse(jsonContent);

  if (!validationResult.success) {
    console.error(
      "Invalid resume schema:",
      JSON.stringify(validationResult.error.format(), null, 2),
    );

    throw new Error("Gemini resume HTML does not match the schema.");
  }

  return generatePdfFromHtml(validationResult.data.html);
}

module.exports = {
  generateInterviewReport,
  generateResumePdf,
};
