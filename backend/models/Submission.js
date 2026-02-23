const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  answers: [Number],
  score: Number
}, { timestamps: true });

module.exports = mongoose.model('Submission', SubmissionSchema);
