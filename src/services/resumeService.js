const { callOllama } = require('./aiService');
const generateResumePrompt = require('../prompts/resumePrompt');

exports.extractResumeInfo = async (resumeText) => {
  const prompt = generateResumePrompt(resumeText);
  console.log(
    "Sending Resume To Ollama..."
  );
  let resultText = await callOllama(prompt);
  console.log("===== OLLAMA RAW RESPONSE =====");
  console.log(resultText);
  console.log("===============================");

  // Extract JSON block robustly
  const startIdx = resultText.indexOf('{');
  const endIdx = resultText.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1) {
    resultText = resultText.substring(startIdx, endIdx + 1);
  }

  try {
    return JSON.parse(resultText);
  } catch (err) {
    console.error("Failed to parse resume JSON:", err);
    return {
      skills: [],
      projects: [],
      experience: []
    };
  }
};
