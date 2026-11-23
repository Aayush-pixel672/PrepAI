const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const {
  generateInterviewReport,
  generateResumePdf,
} = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */

async function generateInterViewReportController(req, res) {
  let resumeText = "";

  if (req.file?.mimetype === "application/pdf") {
    const resumeContent = await new pdfParse.PDFParse(
      Uint8Array.from(req.file.buffer),
    ).getText();

    resumeText = resumeContent.text;
  } else if (
    req.file?.mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({
      buffer: req.file.buffer,
    });

    resumeText = result.value;
  } else if (req.file) {
    return res.status(400).json({
      message: "Unsupported file format. Please upload PDF or DOCX.",
    });
  }
  console.log("RESUME MIME TYPE:", req.file?.mimetype);
  console.log("EXTRACTED TEXT:", JSON.stringify(resumeText));
  console.log("EXTRACTED TEXT LENGTH:", resumeText.trim().length);
  if (
    req.file &&
    resumeText.replace(/--\s*\d+\s+of\s+\d+\s*--/g, "").trim().length < 30
  ) {
    return res.status(400).json({
      message:
        "Unable to extract text from resume. Please upload a valid PDF or DOCX file.",
    });
  }

  const { selfDescription, jobDescription } = req.body;

  let interViewReportByAi;

  try {
    interViewReportByAi = await generateInterviewReport({
      resume: resumeText,
      selfDescription,
      jobDescription,
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        message: error.message,
      });
    }

    throw error;
  }
  console.log(
    "AI GENERATED REPORT:",
    JSON.stringify(interViewReportByAi, null, 2),
  );
  console.log("SCORE FIELDS BEFORE SAVE:", {
    matchScore: interViewReportByAi.matchScore,
    scoreBreakdown: interViewReportByAi.scoreBreakdown,
    scoreCoverage: interViewReportByAi.scoreCoverage,
  });
  const interviewReport = await interviewReportModel.create({
    user: req.user.id,
    resume: resumeText,
    selfDescription,
    jobDescription,
    ...interViewReportByAi,
    title: interViewReportByAi.title?.trim() || "Interview Preparation",
  });

  res.status(201).json({
    message: "Interview report generated successfully.",
    interviewReport,
  });
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
  const { interviewId } = req.params;

  const interviewReport = await interviewReportModel.findOne({
    _id: interviewId,
    user: req.user.id,
  });

  if (!interviewReport) {
    return res.status(404).json({
      message: "Interview report not found.",
    });
  }

  res.status(200).json({
    message: "Interview report fetched successfully.",
    interviewReport,
  });
}

/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
  const interviewReports = await interviewReportModel
    .find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .select(
      "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan",
    );

  res.status(200).json({
    message: "Interview reports fetched successfully.",
    interviewReports,
  });
}

/**
 * @description Controller to delete an interview report.
 */
async function deleteInterviewReportController(req, res) {
  const { interviewId } = req.params;

  const deletedReport = await interviewReportModel.findOneAndDelete({
    _id: interviewId,
    user: req.user.id,
  });

  if (!deletedReport) {
    return res.status(404).json({
      message: "Interview report not found.",
    });
  }

  res.status(200).json({
    message: "Interview report deleted successfully.",
  });
}

/**
 * @description Controller to update completed roadmap tasks.
 */
async function updateRoadmapProgressController(req, res) {
  const { interviewId } = req.params;
  const { completedTasks } = req.body;

  if (
    !Array.isArray(completedTasks) ||
    !completedTasks.every((task) => typeof task === "string")
  ) {
    return res.status(400).json({
      message: "Invalid roadmap progress data.",
    });
  }

  const interviewReport = await interviewReportModel.findOneAndUpdate(
    {
      _id: interviewId,
      user: req.user.id,
    },
    {
      $set: { completedTasks: [...new Set(completedTasks)] },
    },
    { new: true, runValidators: true },
  );

  if (!interviewReport) {
    return res.status(404).json({
      message: "Interview report not found.",
    });
  }

  res.status(200).json({
    message: "Roadmap progress updated successfully.",
    completedTasks: interviewReport.completedTasks,
  });
}

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
  const { interviewReportId } = req.params;

  const interviewReport =
    await interviewReportModel.findById(interviewReportId);

  if (!interviewReport) {
    return res.status(404).json({
      message: "Interview report not found.",
    });
  }

  const { resume, jobDescription, selfDescription } = interviewReport;

  const pdfBuffer = await generateResumePdf({
    resume,
    jobDescription,
    selfDescription,
  });

  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
  });

  res.send(pdfBuffer);
}

module.exports = {
  generateInterViewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
  generateResumePdfController,
  deleteInterviewReportController,
  updateRoadmapProgressController,
};
