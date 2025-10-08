const mongoose = require('mongoose');
const Task = require('../models/Task');
const { sendEmail } = require('../utils/email');

exports.taskSummary = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const { period = 'day', date } = req.query;
    const base = date ? new Date(date) : new Date();
    const start = new Date(base);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    if (period === 'week') end.setDate(start.getDate() + 7); else end.setDate(start.getDate() + 1);

    const [summary] = await Task.aggregate([
      { $match: { userId, createdAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        },
      },
      { $project: { _id: 0 } },
    ]);

    return res.json(summary || { total: 0, completed: 0, pending: 0 });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch summary', error: err.message });
  }
};

exports.taskStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const stats = await Task.aggregate([
      { $match: { userId } },
      {
        $project: {
          status: 1,
          createdAt: 1,
          completedAt: 1,
          completionTimeHours: {
            $cond: [
              { $and: ['$completedAt', { $eq: ['$status', 'Completed'] }] },
              { $divide: [{ $subtract: ['$completedAt', '$createdAt'] }, 1000 * 60 * 60] },
              null,
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          completionRate: {
            $avg: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          avgCompletionHours: { $avg: '$completionTimeHours' },
        },
      },
      { $project: { _id: 0 } },
    ]);
    return res.json(stats[0] || { total: 0, completed: 0, completionRate: 0, avgCompletionHours: null });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
  }
};

exports.emailSummary = async (req, res) => {
  try {
    const userEmail = req.body.email;
    const summaryRes = await this.taskSummary({ ...req, query: { period: 'day' } }, { json: (x) => x });
    const statsRes = await this.taskStats(req, { json: (x) => x });
    const summary = summaryRes || {};
    const stats = statsRes || {};
    const html = `
      <h3>Your Daily Task Summary</h3>
      <p>Total: ${summary.total || 0}, Completed: ${summary.completed || 0}, Pending: ${summary.pending || 0}</p>
      <h4>Stats</h4>
      <p>Completion Rate: ${Math.round((stats.completionRate || 0) * 100)}%</p>
      <p>Avg Completion Time: ${stats.avgCompletionHours ? stats.avgCompletionHours.toFixed(2) : 'N/A'} hours</p>
    `;
    await sendEmail({ to: userEmail, subject: 'Your Task Summary', html });
    return res.json({ message: 'Email sent' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send email summary', error: err.message });
  }
};


