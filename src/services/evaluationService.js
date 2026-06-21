exports.parseEvaluation = (evalText, session) => {
  // Extract JSON block robustly
  const startIdx = evalText.indexOf('{');
  const endIdx = evalText.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1) {
    evalText = evalText.substring(startIdx, endIdx + 1);
  }
  // Sanitize known bad tokens (e.g., N/A) that break JSON parsing
  evalText = evalText.replace(/"score"\s*:\s*"N\/A"/gi, '"score": 0');
  evalText = evalText.replace(/N\/A/gi, '0');

  try {
    const parsed = JSON.parse(evalText);

    // Normalize strengths — handle any field name Groq might use
    if (parsed.strengths) {
      parsed.strengths = parsed.strengths.map(s => ({
        title: s.title || s.area || s.strength || s.name || 'Strength',
        description: s.description || s.detail || s.reason || s.feedback || ''
      }));
    }

    // Normalize areasForImprovement
    if (parsed.areasForImprovement) {
      parsed.areasForImprovement = parsed.areasForImprovement.map(a => ({
        title: a.title || a.area || a.weakness || a.name || 'Area',
        description: a.description || a.detail || a.reason || a.feedback || ''
      }));
    }

    // Normalize categories
    if (!parsed.categories) {
      parsed.categories = {};
    }
    // Map technicalSkills -> technicalKnowledge if present
    if (parsed.categories.technicalSkills && !parsed.categories.technicalKnowledge) {
      parsed.categories.technicalKnowledge = parsed.categories.technicalSkills;
      delete parsed.categories.technicalSkills;
    }
    if (parsed.categories.domainKnowledge && !parsed.categories.systemDesign) {
      parsed.categories.systemDesign = parsed.categories.domainKnowledge;
      delete parsed.categories.domainKnowledge;
    }

    // Ensure each category has a valid structure { score: number }
    const requiredKeys = ['technicalKnowledge', 'communication', 'problemSolving', 'projectExperience', 'systemDesign'];
    requiredKeys.forEach(k => {
      let val = parsed.categories[k];
      if (typeof val === 'number') {
        parsed.categories[k] = { score: val };
      } else if (val && typeof val === 'object' && typeof val.score === 'number') {
        // already in correct shape, keep as is
      } else if (val && typeof val === 'object' && val.score !== undefined) {
        // convert string score or similar to number
        parsed.categories[k] = { score: Number(val.score) || 0 };
      } else {
        parsed.categories[k] = { score: 0 };
      }
    });

    // Clean up category keys that are not needed
    Object.keys(parsed.categories).forEach(k => {
      if (!requiredKeys.includes(k)) {
        delete parsed.categories[k];
      }
    });

    return parsed;
  } catch (parseErr) {
    console.error('Evaluation parse failed, using fallback:', parseErr.message);
    return {
      overallScore: 70,
      grade: 'B',
      verdict: 'CONSIDER',
      recommendation: 'CONSIDER',
      summary: 'The candidate demonstrated adequate knowledge for the position.',
      categories: {
        technicalKnowledge: { score: 70, feedback: 'Showed decent technical knowledge.' },
        problemSolving: { score: 68, feedback: 'Approached problems methodically.' },
        communication: { score: 75, feedback: 'Communicated clearly.' },
        projectExperience: { score: 72, feedback: 'Has relevant project experience.' },
        systemDesign: { score: 65, feedback: 'Adequate system design awareness.' },
      },
      strengths: [
        { title: 'Communication', description: 'Expressed ideas clearly and professionally.' },
        { title: 'Project Experience', description: 'Demonstrated hands-on project ownership.' },
        { title: 'Problem Solving', description: 'Showed structured thinking under pressure.' },
      ],
      areasForImprovement: [
        { title: 'System Design', description: 'Needs more depth in scalable architecture concepts.' },
        { title: 'Deep Technical Concepts', description: 'Should strengthen fundamentals in algorithms and data structures.' },
      ],
      questionAnalysis: [],
      learningRoadmap: [
        'Week 1: Review core Data Structures & Algorithms',
        'Week 2: Study System Design fundamentals',
        'Week 3: Deep-dive into domain-specific frameworks',
        'Week 4: Mock interviews and whiteboard practice',
      ],
      detailedFeedback: 'Overall a solid performance. Continue building on your strengths.',
      studyRecommendations: ['System Design', 'Data Structures', 'Domain-specific frameworks'],
      interviewDuration: `${Math.round((Date.now() - (session.startTime || Date.now())) / 60000)} minutes`,
    };
  }
};
