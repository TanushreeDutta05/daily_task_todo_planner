const mongoose = require('mongoose');
const Label = require('../models/Label');

exports.addLabel = async (req, res) => {
  try {
    const created = await Label.create({ userId: req.user.id, name: req.body.name });
    return res.status(201).json({ id: created._id });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add label', error: err.message });
  }
};

exports.deleteLabel = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const id = new mongoose.Types.ObjectId(req.params.id);
    await Label.deleteOne({ _id: id, userId });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete label', error: err.message });
  }
};

exports.listLabels = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const labels = await Label.aggregate([{ $match: { userId } }, { $sort: { name: 1 } }]);
    return res.json(labels);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list labels', error: err.message });
  }
};


