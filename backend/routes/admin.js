const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Course = require('../models/Course');
const User = require('../models/User');
const Circular = require('../models/Circular');
const bcrypt = require('bcryptjs');

// Middleware ensures only admin
const ensureAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ msg: 'Admins only' });
  next();
};

// Create course
router.post('/courses', auth, ensureAdmin, async (req, res) => {
  const { code, title, description, faculty } = req.body;
  try {
    const course = new Course({ code, title, description, faculty });
    await course.save();
    res.json(course);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List courses
router.get('/courses', auth, ensureAdmin, async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Edit course
router.put('/courses/:id', auth, ensureAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(course);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Delete course
router.delete('/courses/:id', auth, ensureAdmin, async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Add faculty (create user with role faculty) - supports assigning multiple courses
router.post('/faculty', auth, ensureAdmin, async (req, res) => {
  const { name, email, password, courses } = req.body; // courses: optional array of course ids
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: 'Email already used' });
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password || 'password123', salt);
    const user = new User({ name, email, password: hashed, role: 'faculty' });
    if (Array.isArray(courses) && courses.length) user.courses = courses;
    await user.save();

    // if courses provided, set Course.faculty to this user for each course
    if (Array.isArray(courses) && courses.length) {
      for (const cid of courses) {
        try { await Course.findByIdAndUpdate(cid, { faculty: user._id }); } catch(e){ console.warn('Could not assign course to faculty', e); }
      }
    }

    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Update faculty (edit details and assigned courses)
router.put('/faculty/:id', auth, ensureAdmin, async (req, res) => {
  try {
    const uid = req.params.id;
    const user = await User.findOne({ _id: uid, role: 'faculty' });
    if (!user) return res.status(404).json({ msg: 'Faculty not found' });

    const { name, email, password, courses } = req.body;
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    // handle course assignments: courses should be an array of course ids
    if (Array.isArray(courses)) {
      const prev = Array.isArray(user.courses) ? user.courses.map(String) : [];
      const next = courses.map(String);
      // unset faculty for courses that were previously assigned but not in next
      const toUnset = prev.filter(p => !next.includes(p));
      if (toUnset.length) {
        try { await Course.updateMany({ _id: { $in: toUnset } }, { $unset: { faculty: "" } }); } catch(e){ console.warn('Could not unset previous course faculty', e); }
      }
      // assign this user to all courses in next
      for (const cid of next) {
        try { await Course.findByIdAndUpdate(cid, { faculty: user._id }); } catch(e){ console.warn('Could not set course faculty', e); }
      }
      user.courses = next;
    }

    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List faculty
router.get('/faculty/list', auth, ensureAdmin, async (req, res) => {
  try {
    const fac = await User.find({ role: 'faculty' }).select('-password').populate('courses','code title');
    res.json(fac);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Delete faculty
router.delete('/faculty/:id', auth, ensureAdmin, async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'faculty' });
    // unset this user from any courses
    await Course.updateMany({ faculty: req.params.id }, { $unset: { faculty: "" } });
    res.json({ msg: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Student CRUD - only admin
// Create student
router.post('/students', auth, ensureAdmin, async (req, res) => {
  try {
    const { name, email, password, courses } = req.body; // courses: optional array of course ids
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: 'Email already used' });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password || 'student123', salt);
    const user = new User({ name, email, password: hashed, role: 'student' });
    if (Array.isArray(courses) && courses.length) user.courses = courses;
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// List students
router.get('/students', auth, ensureAdmin, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Update student
router.put('/students/:id', auth, ensureAdmin, async (req, res) => {
  try {
    const update = { name: req.body.name, email: req.body.email };
    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      update.password = await bcrypt.hash(req.body.password, salt);
    }
    const student = await User.findOneAndUpdate({ _id: req.params.id, role: 'student' }, update, { new: true }).select('-password');
    res.json(student);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Delete student
router.delete('/students/:id', auth, ensureAdmin, async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'student' });
    res.json({ msg: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Post circular
router.post('/circulars', auth, ensureAdmin, async (req, res) => {
  try {
    const circ = new Circular({ ...req.body, postedBy: req.user._id });
    await circ.save();
    res.json(circ);
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

// Get summary stats (optional)
router.get('/stats', auth, ensureAdmin, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalFaculty = await User.countDocuments({ role: 'faculty' });
    const totalCourses = await Course.countDocuments();
    res.json({ totalStudents, totalFaculty, totalCourses });
  } catch (err) { console.error(err); res.status(500).send('Server error'); }
});

module.exports = router;
