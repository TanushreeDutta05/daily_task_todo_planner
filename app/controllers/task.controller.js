const mongoose = require('mongoose');
const Task = require('../models/Task');

exports.addTask = async (req, res) => {
  try {
    const data = {
      userId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      dueAt: req.body.dueAt,
      categoryId: req.body.categoryId,
      labelIds: req.body.labelIds,
    };
    if (!data.title) return res.status(400).json({ message: 'Title is required' });
    const created = await Task.create(data);
    return res.status(201).json({ id: created._id });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add task', error: err.message });
  }
};

exports.editTask = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const taskId = new mongoose.Types.ObjectId(req.params.id);
    const updates = {};
    ['title', 'description', 'priority', 'dueAt', 'categoryId', 'labelIds'].forEach((k) => {
      if (typeof req.body[k] !== 'undefined') updates[k] = req.body[k];
    });
    await Task.updateOne({ _id: taskId, userId }, { $set: updates });
    const tasks = await Task.aggregate([
      { $match: { _id: taskId, userId } },
      { $limit: 1 },
    ]);
    if (!tasks.length) return res.status(404).json({ message: 'Task not found' });
    return res.json(tasks[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to edit task', error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const taskId = new mongoose.Types.ObjectId(req.params.id);
    await Task.deleteOne({ _id: taskId, userId });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete task', error: err.message });
  }
};

exports.markCompleted = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const taskId = new mongoose.Types.ObjectId(req.params.id);
    await Task.updateOne({ _id: taskId, userId }, { $set: { status: 'Completed', completedAt: new Date() } });
    const tasks = await Task.aggregate([
      { $match: { _id: taskId, userId } },
      { $limit: 1 },
    ]);
    if (!tasks.length) return res.status(404).json({ message: 'Task not found' });
    return res.json(tasks[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark completed', error: err.message });
  }
};

exports.listTasks = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const match = { userId };
    if (req.query.status) match.status = req.query.status;
    if (req.query.categoryId) match.categoryId = new mongoose.Types.ObjectId(req.query.categoryId);
    if (req.query.labels) {
      const ids = String(req.query.labels)
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x) => new mongoose.Types.ObjectId(x));
      if (ids.length) match.labelIds = { $all: ids };
    }

    // due date filters
    if (req.query.due) {
      const now = new Date();
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      if (req.query.due === 'today') {
        end.setDate(start.getDate() + 1);
        match.dueAt = { $gte: start, $lt: end };
      } else if (req.query.due === 'tomorrow') {
        start.setDate(start.getDate() + 1);
        end.setDate(end.getDate() + 2);
        match.dueAt = { $gte: start, $lt: end };
      } else if (req.query.due === 'week') {
        end.setDate(start.getDate() + 7);
        match.dueAt = { $gte: start, $lt: end };
      }
    }

    const tasks = await Task.aggregate([
      { $match: match },
      { $sort: { order: 1, dueAt: 1, createdAt: -1 } },
    ]);
    return res.json(tasks);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list tasks', error: err.message });
  }
};

exports.reorderTasks = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const order = Array.isArray(req.body.order) ? req.body.order : [];
    const bulk = order.map((o) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(o.id), userId },
        update: { $set: { order: Number(o.order) || 0 } },
      },
    }));
    if (bulk.length) await Task.bulkWrite(bulk);
    return res.json({ updated: bulk.length });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to reorder tasks', error: err.message });
  }
};


