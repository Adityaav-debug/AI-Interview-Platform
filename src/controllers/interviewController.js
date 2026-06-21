const { getInterview, createInterview, getInterviewsByUser } = require('../services/interviewService');
const { sendMessageWithFallback, MODEL_NAME, callGemini } = require('../services/aiService');
const { parseEvaluation } = require('../services/evaluationService');
const generateInterviewPrompt = require('../prompts/interviewPrompt');
const generateEvaluationPrompt = require('../prompts/evaluationPrompt');
const { generateNextQuestionPrompt } = require('../prompts/questionPrompt');
const { generateEvaluationPDF } = require('../services/reportService');
const { validationResult } = require('express-validator');

exports.startInterview = async (req, res) => {
  console.log("START INTERVIEW CONTROSLLER HIT");
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { jobTitle, jobDescription, candidateName, experience } = req.body;
    // Normalize: resume parser sends arrays, manual form sends strings
    const rawSkills = req.body.requiredSkills;
    const rawProjects = req.body.projects;
    const requiredSkills = Array.isArray(rawSkills) ? rawSkills.join(', ') : (rawSkills || '');
    const projects = Array.isArray(rawProjects) ? rawProjects.join(', ') : (rawProjects || '');

    // Initialize history with system instructions
    const initialHistory = generateInterviewPrompt(
      candidateName,
      jobTitle,
      jobDescription,
      requiredSkills,
      projects
    );

    const interview = await createInterview({
      user: null,
      candidateName,
      jobTitle,
      jobDescription,
      requiredSkills,
      projects,
      experience,
      history: initialHistory,
      questionCount: 0,
      startTime: Date.now()
    });
    const sessionId = interview._id;

    // Get opening message
    console.time(`[API] Start message duration`);
    const result = await sendMessageWithFallback(
      interview,
      `Start the interview. Welcome ${candidateName} in one sentence. Ask the first question in 1-2 sentences. No lengthy introductions.`
    );
    console.timeEnd(`[API] Start message duration`);

    const openingMessage = result.text;

    interview.history.push({
      role: 'interviewer',
      content: openingMessage,
      timestamp: Date.now(),
    });
    interview.questionCount++;
    await interview.save();

    res.json({
      sessionId,
      message: openingMessage,
    });
  } catch (err) {
    console.error('Start interview error:', err);
    res.status(500).json({ error: err.message || 'Failed to start interview' });
  }
};

exports.sendAnswer = async (req, res) => {
  try {
    const { sessionId, answer } = req.body;

    const interview = await getInterview(sessionId);
    if (!interview) {
      return res.status(404).json({ error: 'Session not found' });
    }

    interview.history.push({ role: 'candidate', content: answer, timestamp: Date.now() });

    const currentQ = interview.questionCount;
    const prompt = generateNextQuestionPrompt(currentQ, answer);

    console.time(`[API] Answer response duration`);
    const result = await sendMessageWithFallback(interview, prompt);
    console.timeEnd(`[API] Answer response duration`);

    // Clean AI response to remove hallucinations and trim
    const cleanedResponse = result.text
      .replace('INTERVIEW_COMPLETE', '')
      .replace(/welcome back.*?/gi, '')
      .replace(/it's great to hear.*?/gi, '')
      .replace(/\(Note:.*?\)/gis, '')
      .replace(/Note:.*?[\n]/gi, '')
      .trim();

    interview.history.push({ role: 'interviewer', content: cleanedResponse, timestamp: Date.now() });
    interview.questionCount++;
    await interview.save();

    const isComplete = (result.text && result.text.includes('INTERVIEW_COMPLETE')) || interview.questionCount >= 5;

    res.json({
      message: cleanedResponse,
      isComplete,
    });
  } catch (err) {
    console.error('Send answer error:', err);
    res.status(500).json({ error: err.message || 'Failed to process answer' });
  }
};

exports.evaluateInterview = async (req, res) => {
  try {
    const { sessionId } = req.body;

    const interview = await getInterview(sessionId);
    if (!interview) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const session = interview;

    // Build conversation transcript
    const transcript = session.history
      .map(h => `${h.role === 'interviewer' ? 'INTERVIEWER' : 'CANDIDATE'}: ${h.content}`)
      .join('\n\n');

    const interviewDuration = `${Math.round((Date.now() - session.startTime) / 60000)} minutes`;
    const evaluationPrompt = generateEvaluationPrompt(
      session.jobTitle,
      session.requiredSkills,
      session.candidateName,
      transcript,
      interviewDuration
    );

    console.log(`[EVAL] Starting evaluation for: ${session.candidateName}`);
    console.log(`🤖 Requesting Eval with model: ${MODEL_NAME}`);
    let evalText = await callGemini(evaluationPrompt);
    console.log("\n================ RAW EVALUATION ================\n");
    console.log(evalText);
    console.log("\n================================================\n");
    if (!evalText) throw new Error("All models failed during evaluation");

    // Clean up JSON
    evalText = evalText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    const evaluation = parseEvaluation(evalText, session);

    // Update document with evaluation
    session.score = evaluation.overallScore;
    session.evaluation = evaluation;
    await session.save();
    console.log("=================================");
    console.log("INTERVIEW SAVED");
    console.log("ID:", session._id);
    console.log("Candidate:", session.candidateName);
    console.log("Score:", session.score);
    console.log("Evaluation:", !!session.evaluation);
    console.log("History Count:", session.history.length);
    console.log("=================================");

    res.json({ evaluation });
  } catch (err) {
    console.error('Evaluate error:', err);
    res.status(500).json({ error: err.message || 'Failed to evaluate interview' });
  }
};

exports.getInterviewHistory = async (req, res) => {
  try {
    const interviews = await getInterviewsByUser(null);
    // Sort descending by creation date
    interviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(interviews);
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.downloadReport = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const interview = await getInterview(sessionId);

    if (!interview) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // if (interview.user && interview.user.toString() !== req.user.id) {
    //   return res.status(401).json({ error: 'Unauthorized' });
    // }



    generateEvaluationPDF(interview, res);
  } catch (err) {
    console.error('Download report error:', err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
};
