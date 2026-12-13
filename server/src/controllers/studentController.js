const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const serialize = require('../utils/serializeUser');

const toList = (v) =>
  (Array.isArray(v) ? v : String(v || '').split(','))
    .map((s) => s.trim())
    .filter(Boolean);

// GET /api/students/profile
exports.getProfile = (req, res) => res.json({ user: serialize(req.user) });

// PUT /api/students/profile  (whitelisted fields only)
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, department, cgpa, skills } = req.body;
  if (name !== undefined) req.user.name = name;
  if (department !== undefined) req.user.department = department;
  if (cgpa !== undefined) req.user.cgpa = cgpa;
  if (skills !== undefined) req.user.skills = toList(skills);
  await req.user.save();
  res.json({ user: serialize(req.user) });
});

// GET /api/students  (admin)
exports.listStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });
  res.json({ students: students.map(serialize) });
});
