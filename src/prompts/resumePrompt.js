module.exports = (resumeText) => `You are an expert technical recruiter and resume parser.
Extract the core details from the following resume text.

RESUME TEXT:
${resumeText}

Return exactly in this JSON format, extracting into arrays. Make sure to combine projects and experience if they are long. Keep it concise.
{
  "skills": ["Skill1", "Skill2", "Skill3"],
  "projects": ["Project1 Description", "Project2 Description"],
  "experience": ["Job1 Description", "Job2 Description"]
}`;
