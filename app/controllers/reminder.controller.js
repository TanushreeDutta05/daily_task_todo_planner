const mongoose = require('mongoose');
const Reminder = require('../models/Reminder');

exports.setReminder = async (req, res) => {
  try {
    const data = {
      userId: req.user.id,
      taskId: req.body.taskId,
      type: req.body.type,
      remindAt: req.body.remindAt,
      repeat: req.body.repeat,
    };
    if (!data.taskId || !data.type) return res.status(400).json({ message: 'taskId and type are required' });
    const created = await Reminder.create(data);
    return res.status(201).json({ id: created._id });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to set reminder', error: err.message });
  }
};

exports.editReminder = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const id = new mongoose.Types.ObjectId(req.params.id);
    const updates = {};
    ['type', 'remindAt', 'repeat'].forEach((k) => { if (typeof req.body[k] !== 'undefined') updates[k] = req.body[k]; });
    await Reminder.updateOne({ _id: id, userId }, { $set: updates });
    const docs = await Reminder.aggregate([{ $match: { _id: id, userId } }, { $limit: 1 }]);
    if (!docs.length) return res.status(404).json({ message: 'Reminder not found' });
    return res.json(docs[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to edit reminder', error: err.message });
  }
};

exports.deleteReminder = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const id = new mongoose.Types.ObjectId(req.params.id);
    await Reminder.deleteOne({ _id: id, userId });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete reminder', error: err.message });
  }
};


