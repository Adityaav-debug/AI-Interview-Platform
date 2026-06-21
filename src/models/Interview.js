const mongoose = require("mongoose");

const InterviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  candidateName: String,
  jobTitle: String,
  jobDescription: String,
  requiredSkills: { type: mongoose.Schema.Types.Mixed },
  projects: { type: mongoose.Schema.Types.Mixed },
  experience: { type: mongoose.Schema.Types.Mixed },
  questionCount: { type: Number, default: 0 },
  startTime: { type: Number, default: Date.now },

  history: [
    {
      role: String,
      content: String,
      timestamp: Date
    }
  ],

  score: Number,

  evaluation: Object,

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model(
  "Interview",
  InterviewSchema
);
