const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
    dueAt: { type: Date },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    labelIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Label' }],
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending', index: true },
    order: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', TaskSchema);


