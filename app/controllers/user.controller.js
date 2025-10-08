const mongoose = require('mongoose');
const User = require('../models/User');

exports.getProfile = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const users = await User.aggregate([
      { $match: { _id: userId } },
      { $limit: 1 },
      { $project: { _id: 1, name: 1, email: 1, emailVerified: 1, profilePicture: 1, createdAt: 1, updatedAt: 1 } },
    ]);
    if (!users.length) return res.status(404).json({ message: 'User not found' });
    return res.json(users[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch profile', error: err.message });
  }
};

exports.editProfile = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const updates = {};
    ['name', 'email', 'profilePicture'].forEach((k) => {
      if (typeof req.body[k] !== 'undefined') updates[k] = req.body[k];
    });
    if (Object.keys(updates).length === 0) return res.status(400).json({ message: 'No updates provided' });
    if (updates.email) updates.email = String(updates.email).toLowerCase().trim();

    await User.updateOne({ _id: userId }, { $set: updates });
    const users = await User.aggregate([
      { $match: { _id: userId } },
      { $limit: 1 },
      { $project: { _id: 1, name: 1, email: 1, emailVerified: 1, profilePicture: 1, createdAt: 1, updatedAt: 1 } },
    ]);
    return res.json(users[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update profile', error: err.message });
  }
};


