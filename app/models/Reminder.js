const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', index: true, required: true },
    type: { type: String, enum: ['one_time', 'repeating'], required: true },
    remindAt: { type: Date },
    repeat: {
      frequency: { type: String, enum: ['daily', 'weekly', 'monthly'] },
      interval: { type: Number, default: 1 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', ReminderSchema);


