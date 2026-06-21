const Groq = require('groq-sdk');
const axios = require('axios');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL_NAME = 'llama-3.3-70b-versatile';

// Interview Q&A — Ollama (local, multi-turn)
exports.sendMessageWithFallback = async (session, prompt) => {
  const formattedHistory = session.history
    .slice(-6)
    .map(h => `${h.role === 'interviewer' ? 'Interviewer' : 'Candidate'}:\n${h.content}`)
    .join('\n\n');

  const fullPrompt = `You are an AI interviewer named ARIA.\n\nConversation so far:\n${formattedHistory}\n\nUser: ${prompt}\nAI:`;

  const text = await callOllama(fullPrompt);
  return { text, modelUsed: process.env.OLLAMA_MODEL };
};

// Evaluation — Groq (reliable JSON, fast, free)
exports.callGemini = async (prompt) => {
  const response = await groq.chat.completions.create({
    model: MODEL_NAME,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
  });
  return response.choices[0].message.content;
};

async function callOllama(prompt) {
  const response = await axios.post('http://localhost:11434/api/generate', {
    model: process.env.OLLAMA_MODEL || 'llama3',
    prompt,
    stream: false,
    num_predict: 250,
    temperature: 0.3,
  });
  return response.data.response;
}

exports.callOllama = callOllama;
exports.MODEL_NAME = MODEL_NAME;
