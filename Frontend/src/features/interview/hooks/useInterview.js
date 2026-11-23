import {
  getAllInterviewReports,
  generateInterviewReport,
  getInterviewReportById,
  generateResumePdf,
  deleteInterviewReport,
  updateRoadmapProgress,
} from "../services/interview.api";

import { useContext, useEffect, useState } from "react";
import { InterviewContext } from "../interview.context";
import { useParams } from "react-router";
import { toast } from "react-toastify";

export const useInterview = () => {
  const context = useContext(InterviewContext);
  const { interviewId } = useParams();

  const [downloadingResume, setDownloadingResume] = useState(false);

  if (!context) {
    throw new Error("useInterview must be used within an InterviewProvider");
  }

  const {
    loading,
    setLoading,
    generating,
    setGenerating,
    report,
    setReport,
    reports,
    setReports,
  } = context;

  const generateReport = async ({
    jobDescription,
    selfDescription,
    resumeFile,
  }) => {
    setGenerating(true);

    try {
      const response = await generateInterviewReport({
        jobDescription,
        selfDescription,
        resumeFile,
      });

      setReport(response.interviewReport);
      return response.interviewReport;
    } catch (error) {
      console.error(
        "Generate report failed:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to generate interview report. Check the backend terminal.",
      );

      return null;
    } finally {
      setGenerating(false);
    }
  };

  const getReportById = async (interviewId) => {
    setLoading(true);

    try {
      const response = await getInterviewReportById(interviewId);

      console.log("Fetched interview report:", response.interviewReport);

      setReport(response.interviewReport);
      return response.interviewReport;
    } catch (error) {
      console.error(
        "Fetch report failed:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Failed to fetch interview report",
      );
      setReport(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getReports = async () => {
    setLoading(true);

    try {
      const response = await getAllInterviewReports();
      setReports(response.interviewReports);
      return response.interviewReports;
    } catch (error) {
      console.error(
        "Fetch reports failed:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to fetch your Interview Reports",
      );
      setReports([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (interviewId) => {
    try {
      await deleteInterviewReport(interviewId);

      setReports((prevReports) =>
        prevReports.filter((item) => item._id !== interviewId),
      );

      toast.success("Interview plan deleted successfully!");
      return true;
    } catch (error) {
      console.error(
        "Delete report failed:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Failed to delete interview plan.",
      );

      return false;
    }
  };

  const updateCompletedTasks = async (interviewId, completedTasks) => {
    try {
      const response = await updateRoadmapProgress(interviewId, completedTasks);

      setReport((prev) =>
        prev && prev._id === interviewId
          ? { ...prev, completedTasks: response.completedTasks }
          : prev,
      );

      return true;
    } catch (error) {
      console.error(
        "Roadmap progress update failed:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Failed to save roadmap progress.",
      );

      return false;
    }
  };

  const getResumePdf = async (interviewReportId) => {
    if (downloadingResume) return;

    setDownloadingResume(true);

    try {
      const response = await generateResumePdf({ interviewReportId });

      const url = window.URL.createObjectURL(
        new Blob([response], { type: "application/pdf" }),
      );

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `resume_${interviewReportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success("Your resume has been downloaded successfully!");
    } catch (error) {
      console.error(
        "Resume PDF download failed:",
        error.response?.data || error.message,
      );

      toast.error("Failed to download resume. Please try again.");
    } finally {
      setDownloadingResume(false);
    }
  };

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    } else {
      getReports();
    }
  }, [interviewId]);

  return {
    loading,
    generating,
    downloadingResume,
    report,
    reports,
    generateReport,
    getReportById,
    getReports,
    getResumePdf,
    deleteReport,
    updateCompletedTasks,
  };
};
