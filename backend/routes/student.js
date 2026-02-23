const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const Circular = require('../models/Circular');
const Attendance = require('../models/Attendance');
const Material = require('../models/Material');
const User = require('../models/User');

// List circulars (visible to all logged users)
router.get('/circulars', auth, async (req, res) => {
  try {
    const circ = await Circular.find().sort({ createdAt: -1 });
    res.json(circ);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List quizzes
router.get('/quizzes', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find().populate('createdBy','name');
    res.json(quizzes);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Submit quiz
router.post('/quizzes/:id/submit', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ msg: 'Quiz not found' });
    const { answers } = req.body; // array of selected indexes
    if (!Array.isArray(answers)) return res.status(400).json({ msg: 'Answers must be an array' });
    if (answers.length !== quiz.questions.length) return res.status(400).json({ msg: 'Answers length does not match number of questions' });
    // validate each answer index
    for (let i = 0; i < answers.length; i++) {
      const a = answers[i];
      if (!Number.isInteger(a) && String(a).match(/^-?\d+$/) === null) return res.status(400).json({ msg: `Answer for question ${i+1} must be an integer index` });
      const ai = Number(a);
      if (ai < 0 || ai >= (quiz.questions[i].options || []).length) return res.status(400).json({ msg: `Answer for question ${i+1} is out of range` });
      answers[i] = ai;
    }
    // calculate score
    let score = 0;
    quiz.questions.forEach((q, idx) => { if (q.correctIndex === answers[idx]) score++; });
    const submission = new Submission({ quiz: quiz._id, student: req.user._id, answers, score });
    await submission.save();
    res.json({ score, submissionId: submission._id });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get student's submissions
router.get('/submissions', auth, async (req, res) => {
  try {
    const subs = await Submission.find({ student: req.user._id }).populate('quiz','title');
    res.json(subs);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get student's attendance records
router.get('/attendance', auth, async (req, res) => {
  try {
    const records = await Attendance.find({ present: req.user._id }).populate('course','code title').sort({ date: -1 });
    res.json(records);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get attendance summary for the student (total sessions and present count)
router.get('/attendance/summary', auth, async (req, res) => {
  try {
    // get student's courses
    const student = req.user; // auth middleware attaches user
    const courseIds = (student.courses || []).map(id => id.toString());

    // If student has no courses, consider all courses' attendance as total
    const courseFilter = courseIds.length ? { course: { $in: courseIds } } : {};

    const total = await Attendance.countDocuments(courseFilter);
    const present = await Attendance.countDocuments({ ...courseFilter, present: req.user._id });

    // per-course breakdown
    const breakdown = await Attendance.find(courseFilter).populate('course','code title');
    const perCourse = {};
    breakdown.forEach(rec => {
      const cid = rec.course?._id?.toString() || 'unknown';
      if (!perCourse[cid]) perCourse[cid] = { course: rec.course, total: 0, present: 0 };
      perCourse[cid].total += 1;
      if ((rec.present || []).map(p=>p.toString()).includes(req.user._id.toString())) perCourse[cid].present += 1;
    });

    const perCourseArr = Object.values(perCourse);

    const percent = total === 0 ? 0 : Math.round((present / total) * 100);
    res.json({ total, present, percent, perCourse: perCourseArr });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get materials for student's courses
router.get('/materials', auth, async (req, res) => {
  try {
    const student = req.user;
    const courseIds = (student.courses || []).map(id => id.toString());
    const filter = courseIds.length ? { course: { $in: courseIds } } : {};
    const mats = await Material.find(filter).populate('uploadedBy','name').populate('course','code title').sort({ createdAt: -1 });
    res.json(mats);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Update own profile (name, rollNumber, phone)
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ msg: 'User not found' });
    const { name, rollNumber, phone } = req.body;
    if (typeof name === 'string') user.name = name;
    if (typeof rollNumber !== 'undefined') user.rollNumber = rollNumber;
    if (typeof phone !== 'undefined') user.phone = phone;
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, rollNumber: user.rollNumber, phone: user.phone, role: user.role });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
