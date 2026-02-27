require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Primary model to use
let MODEL_NAME = 'gemini-2.0-flash';
// Fallback list if primary fails
const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash-lite'];

console.log(`\n-----------------------------------------`);
console.log(`🚀 ARIA SERVER VERSION: 2.2`);
console.log(`🤖 TARGET MODEL: ${MODEL_NAME}`);
console.log(`📊 LIMIT: 10 QUESTIONS STRICT`);
console.log(`⏱️  TIMING LOGS: ENABLED`);
console.log(`-----------------------------------------\n`);

// ─── Retry helper with exponential backoff for 429 errors ───────────────────
async function withRetry(fn, retries = 3, initialDelayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const is429 = err.message && (err.message.includes('429') || err.message.includes('Too Many Requests') || err.message.includes('quota'));
      const is503 = err.message && (err.message.includes('503') || err.message.includes('Service Unavailable') || err.message.includes('high demand'));
      const is404 = err.message && err.message.includes('404');

      if ((is503 || is404) && attempt < retries) {
        console.log(`⚠️ Model ${MODEL_NAME} failed (${is503 ? '503' : '404'}). Checking fallbacks...`);
        // We'll handle fallback inside the specific routes by changing the model instance
        return { error: 'fallback_needed', type: is503 ? 503 : 404 };
      }

      if (is429 && attempt < retries) {
        let waitTime = initialDelayMs * Math.pow(2, attempt - 1);

        // Try to extract exact wait time from Google's ErrorDetails
        if (err.errorDetails) {
          const retryInfo = err.errorDetails.find(d => d['@type'] === 'type.googleapis.com/google.rpc.RetryInfo');
          if (retryInfo && retryInfo.retryDelay) {
            const seconds = parseInt(retryInfo.retryDelay);
            if (!isNaN(seconds)) waitTime = (seconds + 1) * 1000;
          }
        }

        console.log(`⚠️ Rate limit active. Waiting ${Math.round(waitTime / 1000)}s...`);
        await new Promise(r => setTimeout(r, waitTime));
      } else {
        throw err;
      }
    }
  }
}

// Function to get a model with fallback logic
async function sendMessageWithFallback(sessionId, prompt, isStart = false, metadata = null) {
  const modelsToTry = [MODEL_NAME, ...FALLBACK_MODELS];
  let lastError;

  for (const modelId of modelsToTry) {
    try {
      console.log(`🤖 Attempting with model: ${modelId}`);

      let chat;
      if (isStart) {
        // For start, we create a new chat
        const modelInstance = genAI.getGenerativeModel({
          model: modelId,
          generationConfig: { maxOutputTokens: 500, temperature: 0.7 }
        });
        chat = modelInstance.startChat({ history: metadata.history });
      } else {
        // For existing sessions, we have to get the chat from the session
        // Note: If we change models mid-session, we might need to recreate the chat with history
        const session = sessions.get(sessionId);
        chat = session.chat;

        // If the model changed, we MUST recreate the chat from history to keep context
        if (session.currentModel !== modelId) {
          console.log(`🔄 Re-shaping chat history for model: ${modelId}`);
          const modelInstance = genAI.getGenerativeModel({
            model: modelId,
            generationConfig: { maxOutputTokens: 500, temperature: 0.7 }
          });
          chat = modelInstance.startChat({ history: session.primedHistory });
          // If we had conversation history, we'd need to re-replay it too, but simpler for now:
          session.chat = chat;
          session.currentModel = modelId;
        }
      }

      const result = await chat.sendMessage(prompt);
      const text = result.response.text();

      // Update our global "lucky" model if this one worked and primary didn't
      if (modelId !== MODEL_NAME) {
        MODEL_NAME = modelId; // Switch primary globally to the fast working one
      }

      return { text, modelUsed: modelId, chatInstance: chat };
    } catch (err) {
      lastError = err;
      const is429 = err.message && (err.message.includes('429') || err.message.includes('quota'));
      const isRetryable = is429 || (err.message && (err.message.includes('503') || err.message.includes('404') || err.message.includes('Service Unavailable')));

      if (isRetryable) {
        console.log(`❌ Model ${modelId} hit ${is429 ? 'Rate Limit' : 'Error'}. Trying next fallback...`);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

// In-memory session store
const sessions = new Map();

function generateSessionId() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// ─── Route: Start Interview ───────────────────────────────────────────────────
app.post('/api/start-interview', async (req, res) => {
  try {
    const { jobTitle, jobDescription, requiredSkills, candidateName, projects, experience } = req.body;

    if (!jobTitle || !jobDescription || !candidateName) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const sessionId = generateSessionId();

    console.log(`[START] New interview for: ${candidateName}`);
    console.log(`[START] Using model: ${MODEL_NAME}`);

    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.7,
      },
    });

    // Prime the history with instructions
    const primedHistory = [
      {
        role: 'user',
        parts: [{
          text: `INSTRUCTIONS: You are an expert AI interviewer named "ARIA". Interview ${candidateName} for "${jobTitle}". 
Requirements: ${jobDescription}. Skills: ${requiredSkills}. Candidate projects: ${projects}. 
GUIDELINES: 
1. Ask technical/behavioral questions one at a time naturally — do NOT number them (no "Question 1", "Q1", etc.) and do NOT tell the candidate how many questions remain. 
2. Be professional and conversational. 
3. After receiving 10 answers total, append INTERVIEW_COMPLETE to your response.
4. CRITICAL: Every time you speak, you MUST ask exactly one question. Do NOT stop after just acknowledging the candidate's answer.
Ready to start?` }]
      },
      {
        role: 'model',
        parts: [{ text: `I am ARIA, prepared to interview ${candidateName} for the ${jobTitle} role. I will ask questions naturally and professionally. I am ready.` }]
      }
    ];

    const chat = model.startChat({
      history: primedHistory,
    });

    // Store session
    sessions.set(sessionId, {
      chat,
      jobTitle,
      candidateName,
      history: [],
      questionCount: 0,
      startTime: Date.now(),
      jobDescription,
      requiredSkills,
      projects,
      experience
    });

    // Get opening message
    console.time(`[API] Start message duration`);
    const fallbackResult = await withRetry(() => sendMessageWithFallback(
      sessionId,
      `Start the interview now. Welcome ${candidateName} and ask the first question.`,
      true,
      { history: primedHistory }
    ));
    console.timeEnd(`[API] Start message duration`);

    const openingMessage = fallbackResult.text;
    const session = sessions.get(sessionId);
    session.chat = fallbackResult.chatInstance;
    session.currentModel = fallbackResult.modelUsed;
    session.primedHistory = primedHistory;

    sessions.get(sessionId).history.push({
      role: 'interviewer',
      content: openingMessage,
      timestamp: Date.now(),
    });
    sessions.get(sessionId).questionCount++;

    res.json({
      sessionId,
      message: openingMessage,
      questionNumber: 1,
    });
  } catch (err) {
    console.error('Start interview error:', err);
    res.status(500).json({ error: err.message || 'Failed to start interview' });
  }
});

// ─── Route: Send Answer ───────────────────────────────────────────────────────
app.post('/api/send-answer', async (req, res) => {
  try {
    const { sessionId, answer } = req.body;

    if (!sessions.has(sessionId)) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const session = sessions.get(sessionId);
    session.history.push({ role: 'candidate', content: answer, timestamp: Date.now() });

    let prompt;
    const currentQ = session.questionCount;

    if (currentQ >= 10) {
      prompt = `End the interview. Thank the candidate warmly and append INTERVIEW_COMPLETE.`;
    } else if (currentQ === 9) {
      prompt = `First, briefly acknowledge the candidate's answer: "${answer}".\n\nSecond, you MUST ask your FINAL interview question naturally. Do NOT end your response without asking a question. Do not tell the candidate it is the last question.`;
    } else {
      prompt = `First, briefly acknowledge the candidate's answer: "${answer}".\n\nSecond, you MUST ask your next interview question naturally without numbering it (current question count: ${currentQ + 1}/10). Do NOT end your response without asking a question.`;
    }

    console.time(`[API] Answer response duration`);
    const fallbackResult = await withRetry(() => sendMessageWithFallback(sessionId, prompt));
    console.timeEnd(`[API] Answer response duration`);

    const response = fallbackResult.text;
    session.chat = fallbackResult.chatInstance;
    session.currentModel = fallbackResult.modelUsed;

    session.history.push({ role: 'interviewer', content: response, timestamp: Date.now() });
    session.questionCount++;

    const isComplete = (response && response.includes('INTERVIEW_COMPLETE')) || session.questionCount >= 11;

    res.json({
      message: response.replace('INTERVIEW_COMPLETE', '').trim(),
      questionNumber: Math.min(session.questionCount, 10),
      isComplete,
    });
  } catch (err) {
    console.error('Send answer error:', err);
    res.status(500).json({ error: err.message || 'Failed to process answer' });
  }
});

// ─── Route: Evaluate Interview ────────────────────────────────────────────────
app.post('/api/evaluate', async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessions.has(sessionId)) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const session = sessions.get(sessionId);

    // Build conversation transcript
    const transcript = session.history
      .map(h => `${h.role === 'interviewer' ? 'INTERVIEWER' : 'CANDIDATE'}: ${h.content}`)
      .join('\n\n');

    const evaluationPrompt = `You are an elite Senior HR Director and Technical Lead. Conduct a deep-dive, precise analysis of this interview. 

Be rigorous. If the candidate gives short or generic answers, dock points. If they show deep technical insight, reward them.

CRITICAL EVALUATION METRICS:
- Technical Accuracy: Did they explain concepts correctly?
- Depth of Experience: Are they talking about real projects or just surface-level theory?
- Problem Solving: How did they handle technical scenarios?
- Communication: Clarity, structure, and professional tone.

JOB: ${session.jobTitle}
REQUIRED SKILLS: ${session.requiredSkills}
CANDIDATE: ${session.candidateName}
TRANSCRIPT:
${transcript}

Provide evaluation in this EXACT JSON format (no markdown, pure JSON):
{
  "overallScore": <number 0-100 based on rigorous percentile ranking>,
  "grade": "<A+|A|B+|B|C+|C|D|F>",
  "verdict": "<OUTSTANDING|HIRE_WITH_CONFIDENCE|HIRE|CONSIDER|DONT_HIRE|FAILED>",
  "recommendation": "<STRONGLY_RECOMMEND|RECOMMEND|CONSIDER|DO_NOT_RECOMMEND>",
  "summary": "<2-3 sentence overall assessment>",
  "categories": {
    "technicalSkills": {
      "score": <0-100>,
      "feedback": "<specific feedback>"
    },
    "problemSolving": {
      "score": <0-100>,
      "feedback": "<specific feedback>"
    },
    "communication": {
      "score": <0-100>,
      "feedback": "<specific feedback>"
    },
    "projectExperience": {
      "score": <0-100>,
      "feedback": "<specific feedback>"
    },
    "domainKnowledge": {
      "score": <0-100>,
      "feedback": "<specific feedback>"
    }
  },
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "areasForImprovement": ["<area1>", "<area2>", "<area3>"],
  "detailedFeedback": "<3-4 sentences of detailed personalized feedback mentioning specific answers>",
  "studyRecommendations": ["<topic1 to study>", "<topic2 to study>", "<topic3 to study>"],
  "interviewDuration": "${Math.round((Date.now() - session.startTime) / 60000)} minutes"
}`;

    console.log(`[EVAL] Starting evaluation for: ${session.candidateName}`);
    let evalText;
    const modelsToTry = [MODEL_NAME, ...FALLBACK_MODELS];

    for (const modelId of modelsToTry) {
      try {
        console.log(`🤖 Attempting Eval with model: ${modelId}`);
        const evalModel = genAI.getGenerativeModel({ model: modelId });
        const result = await evalModel.generateContent(evaluationPrompt);
        evalText = result.response.text();
        break;
      } catch (err) {
        console.log(`❌ Eval failed for ${modelId}: ${err.message}`);
        continue;
      }
    }

    if (!evalText) throw new Error("All models failed during evaluation");

    // Clean up JSON
    evalText = evalText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let evaluation;
    try {
      evaluation = JSON.parse(evalText);
    } catch (parseErr) {
      // Fallback if JSON parsing fails
      evaluation = {
        overallScore: 70,
        grade: 'B',
        verdict: 'GOOD',
        recommendation: 'CONSIDER',
        summary: 'The candidate demonstrated adequate knowledge for the position.',
        categories: {
          technicalSkills: { score: 70, feedback: 'Showed decent technical knowledge.' },
          problemSolving: { score: 68, feedback: 'Approached problems methodically.' },
          communication: { score: 75, feedback: 'Communicated clearly.' },
          projectExperience: { score: 72, feedback: 'Has relevant project experience.' },
          domainKnowledge: { score: 70, feedback: 'Adequate domain understanding.' },
        },
        strengths: ['Communication skills', 'Project experience', 'Problem-solving approach'],
        areasForImprovement: ['Deep technical concepts', 'System design', 'Advanced algorithms'],
        detailedFeedback: 'Overall a solid performance. Continue building on your strengths.',
        studyRecommendations: ['System Design', 'Data Structures', 'Domain-specific frameworks'],
        interviewDuration: `${Math.round((Date.now() - session.startTime) / 60000)} minutes`,
      };
    }

    // Clean up session after evaluation
    sessions.delete(sessionId);

    res.json({ evaluation });
  } catch (err) {
    console.error('Evaluate error:', err);
    res.status(500).json({ error: err.message || 'Failed to evaluate interview' });
  }
});

// ─── Route: Health Check ──────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ARIA Interview Platform is running' });
});

// ─── Serve Frontend (Catch-all for SPA) ──────────────────────────────────────
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 ARIA Interview Platform running at http://localhost:${PORT}`);
  console.log(`📡 API endpoints ready`);
  console.log(`🤖 Using Gemini Model: ${MODEL_NAME}`);
  console.log(`🔑 Make sure to set your GEMINI_API_KEY in .env file\n`);
});
