exports.generateNextQuestionPrompt = (currentQ, answer) => {

  if (currentQ >= 5) {
    return `
End the interview.

Thank the candidate professionally.

Do not ask any more questions.

Reply with only:

INTERVIEW_COMPLETE
`;
  }

  return `
Candidate Answer:

${answer}

Rules:
1. Ask ONLY ONE follow-up question.
2. Ask a detailed follow-up question (3-5 sentences). Add context or a scenario to make it specific.
3. Never explain your reasoning or add notes.
4. Return ONLY the question text, nothing else.
`;
};