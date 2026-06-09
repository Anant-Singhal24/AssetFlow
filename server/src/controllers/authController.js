const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || '7d',
  });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'Email already registered');
  const user = new User({ name, email: email.toLowerCase(), role: 'user' });
  await user.setPassword(password);
  await user.save();
  const token = signToken(user);
  res.status(201).json({ token, user: user.toSafeJSON() });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await user.verifyPassword(password))) {
    throw new ApiError(401, 'Invalid credentials');
  }
  const token = signToken(user);
  res.json({ token, user: user.toSafeJSON() });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

exports.logout = (_req, res) => res.json({ ok: true });

exports.googleEnabled = (_req, res) =>
  res.json({ enabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) });

exports.googleCallback = (req, res) => {
  const token = signToken(req.user);
  const redirect = `${process.env.CLIENT_URL || 'http://localhost:5173'}/oauth/callback?token=${token}`;
  res.redirect(redirect);
};
