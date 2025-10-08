const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');

function signAuthToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET || 'dev_secret', {
    subject: String(userId),
    expiresIn: '7d',
  });
}

function signEmailToken(userId) {
  return jwt.sign({ purpose: 'email_verify' }, process.env.JWT_EMAIL_SECRET || process.env.JWT_SECRET || 'dev_email_secret', {
    subject: String(userId),
    expiresIn: '1d',
  });
}

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const existing = await User.aggregate([
      { $match: { email: String(email).toLowerCase().trim() } },
      { $limit: 1 },
      { $project: { _id: 1 } },
    ]);
    if (existing.length) return res.status(409).json({ message: 'Email already in use' });

    const user = await User.create({ name, email, password });
    const token = signEmailToken(user._id);
    const verifyUrl = `${req.protocol}://${req.get('host')}/api/auth/verify?token=${token}`;

    await sendEmail({
      to: user.email,
      subject: 'Verify your email',
      html: `<p>Hello ${user.name},</p><p>Please verify your email by clicking <a href="${verifyUrl}">this link</a>.</p>`
    });

    return res.status(201).json({ message: 'Signup successful. Verification email sent.' });
  } catch (err) {
    return res.status(500).json({ message: 'Signup failed', error: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).json({ message: 'Missing token' });
    const decoded = jwt.verify(token, process.env.JWT_EMAIL_SECRET || process.env.JWT_SECRET || 'dev_email_secret');
    const userId = new mongoose.Types.ObjectId(decoded.sub);
    await User.updateOne({ _id: userId }, { $set: { emailVerified: true } });
    return res.json({ message: 'Email verified' });
  } catch (err) {
    return res.status(400).json({ message: 'Invalid token', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

    const users = await User.aggregate([
      { $match: { email: String(email).toLowerCase().trim() } },
      { $limit: 1 },
      { $project: { _id: 1, name: 1, email: 1, password: 1, emailVerified: 1 } },
    ]);
    if (!users.length) return res.status(401).json({ message: 'Invalid credentials' });
    const userDoc = users[0];
    const bcrypt = require('bcryptjs');
    const ok = await bcrypt.compare(password, userDoc.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signAuthToken(userDoc._id);
    return res.json({ token, user: { id: userDoc._id, name: userDoc.name, email: userDoc.email, emailVerified: userDoc.emailVerified } });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed', error: err.message });
  }
};


