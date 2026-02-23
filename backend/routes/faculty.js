const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Course = require('../models/Course');
const Material = require('../models/Material');
const multer = require('multer');
const path = require('path');

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'))
  },
  filename: function (req, file, cb) {
    const safe = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.\-_]/g,'_');
    cb(null, safe);
  }
});
const upload = multer({ storage, fileFilter: (req, file, cb) => {
  // accept pdf only
  if (file.mimetype === 'application/pdf') cb(null, true); else cb(new Error('Only PDF files allowed'));
}});

// Only faculty
const ensureFaculty = (req, res, next) => {
  if (!req.user || req.user.role !== 'faculty') return res.status(403).json({ msg: 'Faculty only' });
  next();
};

// Create quiz
router.post('/quizzes', auth, ensureFaculty, async (req, res) => {
  try {
    const { title, questions } = req.body;
    // Basic validation
    if (!title || typeof title !== 'string') return res.status(400).json({ msg: 'Title is required' });
    if (!Array.isArray(questions) || questions.length === 0) return res.status(400).json({ msg: 'At least one question is required' });
    // normalize and validate questions
    const normQ = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const text = q.question || q.text;
      if (!text || typeof text !== 'string') return res.status(400).json({ msg: `Question ${i+1} text is required` });
      if (!Array.isArray(q.options) || q.options.length < 2) return res.status(400).json({ msg: `Question ${i+1} must have at least 2 options` });
      const correctIndex = Number.isInteger(q.correctIndex) ? q.correctIndex : parseInt(q.correctIndex,10);
      if (isNaN(correctIndex) || correctIndex < 0 || correctIndex >= q.options.length) return res.status(400).json({ msg: `Question ${i+1} has invalid correctIndex` });
      normQ.push({ question: text, options: q.options, correctIndex });
    }
    const quiz = new Quiz({ title, questions: normQ, createdBy: req.user._id });
    await quiz.save();
    res.json(quiz);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List quizzes created by this faculty
router.get('/quizzes', auth, ensureFaculty, async (req, res) => {
  try {
    const list = await Quiz.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Update a quiz (only by its creator)
router.put('/quizzes/:id', auth, ensureFaculty, async (req, res) => {
  try {
    const { title, questions } = req.body;
    if (!title || typeof title !== 'string') return res.status(400).json({ msg: 'Title is required' });
    if (!Array.isArray(questions) || questions.length === 0) return res.status(400).json({ msg: 'At least one question is required' });
    const normQ = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const text = q.question || q.text;
      if (!text || typeof text !== 'string') return res.status(400).json({ msg: `Question ${i+1} text is required` });
      if (!Array.isArray(q.options) || q.options.length < 2) return res.status(400).json({ msg: `Question ${i+1} must have at least 2 options` });
      const correctIndex = Number.isInteger(q.correctIndex) ? q.correctIndex : parseInt(q.correctIndex,10);
      if (isNaN(correctIndex) || correctIndex < 0 || correctIndex >= q.options.length) return res.status(400).json({ msg: `Question ${i+1} has invalid correctIndex` });
      normQ.push({ question: text, options: q.options, correctIndex });
    }
    const quiz = await Quiz.findOneAndUpdate({ _id: req.params.id, createdBy: req.user._id }, { title, questions: normQ }, { new: true });
    if (!quiz) return res.status(404).json({ msg: 'Quiz not found or not permitted' });
    res.json(quiz);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Delete a quiz
router.delete('/quizzes/:id', auth, ensureFaculty, async (req, res) => {
  try {
    const deleted = await Quiz.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!deleted) return res.status(404).json({ msg: 'Quiz not found or not permitted' });
    res.json({ msg: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get submissions for a quiz
router.get('/quizzes/:id/submissions', auth, ensureFaculty, async (req, res) => {
  try {
    const subs = await Submission.find({ quiz: req.params.id }).populate('student','name email');
    res.json(subs);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get students for a course (so faculty can mark attendance)
router.get('/students', auth, ensureFaculty, async (req, res) => {
  try {
    const { course } = req.query;
    // find courses assigned to faculty
    const assigned = await Course.find({ faculty: req.user._id }).select('_id');
    const assignedIds = assigned.map(c=>c._id.toString());
    let courseId = course;
    if (!courseId) {
      // default to first assigned course
      if (assignedIds.length === 0) return res.status(403).json({ msg: 'No courses assigned' });
      courseId = assignedIds[0];
    }
    if (!assignedIds.includes(courseId.toString())) return res.status(403).json({ msg: 'Not assigned to this course' });
    // Return all students for marking attendance (do not require students to be enrolled in the course)
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List courses assigned to this faculty
router.get('/courses', auth, ensureFaculty, async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user._id }).populate('faculty','name');
    res.json(courses);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Faculty upload material (PDF)
router.post('/materials', auth, ensureFaculty, upload.single('file'), async (req, res) => {
  try {
    const { course, title } = req.body;
    if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });
    if (!title) return res.status(400).json({ msg: 'Title is required' });
    // ensure faculty assigned to course
    const c = await Course.findById(course);
    if (!c) return res.status(404).json({ msg: 'Course not found' });
    if (!c.faculty || c.faculty.toString() !== req.user._id.toString()) return res.status(403).json({ msg: 'Not permitted to upload materials for this course' });

    const mat = new Material({ title, filename: req.file.filename, originalName: req.file.originalname, course, uploadedBy: req.user._id });
    await mat.save();
    res.json(mat);
  } catch (err) { console.error(err); res.status(500).json({ msg: err.message || 'Server error' }); }
});

// List materials for a course (faculty view)
router.get('/materials', auth, ensureFaculty, async (req, res) => {
  try {
    const { course } = req.query;
    // verify faculty assigned
    const assigned = await Course.find({ faculty: req.user._id }).select('_id');
    const assignedIds = assigned.map(c=>c._id.toString());
    let courseId = course;
    if (!courseId) {
      if (assignedIds.length === 0) return res.status(403).json({ msg: 'No courses assigned' });
      courseId = assignedIds[0];
    }
    if (!assignedIds.includes(courseId.toString())) return res.status(403).json({ msg: 'Not assigned to this course' });

    const list = await Material.find({ course: courseId }).populate('uploadedBy','name').sort({ createdAt: -1 });
    res.json(list);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Mark attendance for a course/date
router.post('/attendance', auth, ensureFaculty, async (req, res) => {
  try {
    const { course, date, present } = req.body; // present: array of student ids
    // basic validation
    if (!course) return res.status(400).json({ msg: 'Course id is required' });
    if (!Array.isArray(present)) return res.status(400).json({ msg: 'Present must be an array of student ids' });
    const dt = new Date(date);
    if (isNaN(dt.getTime())) return res.status(400).json({ msg: 'Invalid date' });

    // ensure faculty is assigned to this course
    const c = await Course.findById(course);
    if (!c) return res.status(404).json({ msg: 'Course not found' });
    if (!c.faculty || c.faculty.toString() !== req.user._id.toString()) return res.status(403).json({ msg: 'Not permitted to mark attendance for this course' });

    const att = new Attendance({ course, date: dt, present, markedBy: req.user._id });
    await att.save();
    res.json(att);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List attendance records for faculty (optionally filter by course)
router.get('/attendance', auth, ensureFaculty, async (req, res) => {
  try {
    const { course } = req.query;
    const q = { markedBy: req.user._id };
    if (course) q.course = course;
    const list = await Attendance.find(q).populate('present','name email').populate('course','code title').sort({ date: -1 });
    res.json(list);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
