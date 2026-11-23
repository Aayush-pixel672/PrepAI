const express = require("express");
const{authUser} = require("../middlewares/auth.middleware")
const interviewRouter = express.Router();
const interviewController = require("../controllers/interview.controller");
const upload = require("../middlewares/file.middleware")
interviewRouter.post(
    "/",
    authUser,
    upload.single("resume"),
    interviewController.generateInterViewReportController
);

interviewRouter.get(
    "/",
    authUser,
    interviewController.getAllInterviewReportsController
);

interviewRouter.get(
    "/report/:interviewId",
    authUser,
    interviewController.getInterviewReportByIdController
);

interviewRouter.delete(
  "/:interviewId",
  authUser,
  interviewController.deleteInterviewReportController
);

interviewRouter.patch(
  "/:interviewId/roadmap-progress",
  authUser,
  interviewController.updateRoadmapProgressController
);

interviewRouter.post(
    "/resume/pdf/:interviewReportId",
    authUser,
    interviewController.generateResumePdfController
)



module.exports = interviewRouter;