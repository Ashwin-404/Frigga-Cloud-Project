const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const serialize = require('../utils/serializeUser');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/register  (students only; role is forced server-side)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, department, cgpa } = req.body;
  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const user = await User.create({ name, email, password, department, cgpa, role: 'student' });
  res.status(201).json({ token: signToken(user._id), user: serialize(user) });
});

// POST /api/auth/login  (students and admins)
exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: signToken(user._id), user: serialize(user) });
});

// GET /api/auth/me
exports.me = (req, res) => res.json({ user: serialize(req.user) });
