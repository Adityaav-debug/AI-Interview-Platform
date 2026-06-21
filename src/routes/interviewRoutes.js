const express = require("express");
const { body } = require("express-validator");

const router = express.Router();

const {
    startInterview,
    sendAnswer,
    evaluateInterview,
    getInterviewHistory,
    downloadReport
} = require("../controllers/interviewController");
const authMiddleware = require("../middleware/authMiddleware");

router.post(
    "/start",

    [
        body("jobTitle").notEmpty(),
        body("candidateName").notEmpty()
    ],
    startInterview
);

router.post(
    "/answer",

    sendAnswer
);

router.post(
    "/evaluate",

    evaluateInterview
);

router.get(
    "/history",

    getInterviewHistory
);

router.get(
    "/:sessionId/report",

    downloadReport
);

module.exports = router;
