const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isDatabaseConnected } = require('../config/db');

function signToken(user) {
  const secret = process.env.JWT_SECRET || 'vibecode_dev_fallback_secret';
  return jwt.sign(
    { id: user._id.toString(), email: user.email, name: user.name },
    secret,
    { expiresIn: '7d' }
  );
}

async function register(req, res) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      success: false,
      error: 'Database is not connected (Guest Mode active). Add MONGO_URI in .env to enable accounts.'
    });
  }

  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || !email || password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Name, valid email, and password (min 6 chars) are required.'
      });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Registration failed.' });
  }
}

async function login(req, res) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      success: false,
      error: 'Database is not connected (Guest Mode active). Add MONGO_URI in .env to enable login.'
    });
  }

  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.status(200).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Login failed.' });
  }
}

async function getMe(req, res) {
  return res.status(200).json({ success: true, user: req.user });
}

module.exports = { register, login, getMe };
