const Interview = require('../models/Interview');

exports.getInterview = (id) => Interview.findById(id);

exports.getInterviewsByUser = (userId) => Interview.find({ user: userId });

exports.createInterview = (data) => Interview.create(data);
