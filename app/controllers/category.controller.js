const mongoose = require('mongoose');
const Category = require('../models/Category');

exports.addCategory = async (req, res) => {
  try {
    const created = await Category.create({ userId: req.user.id, name: req.body.name, description: req.body.description });
    return res.status(201).json({ id: created._id });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add category', error: err.message });
  }
};

exports.editCategory = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const id = new mongoose.Types.ObjectId(req.params.id);
    const updates = {};
    ['name', 'description'].forEach((k) => { if (typeof req.body[k] !== 'undefined') updates[k] = req.body[k]; });
    await Category.updateOne({ _id: id, userId }, { $set: updates });
    const cats = await Category.aggregate([{ $match: { _id: id, userId } }, { $limit: 1 }]);
    if (!cats.length) return res.status(404).json({ message: 'Category not found' });
    return res.json(cats[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to edit category', error: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const id = new mongoose.Types.ObjectId(req.params.id);
    await Category.deleteOne({ _id: id, userId });
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete category', error: err.message });
  }
};

exports.listCategories = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const cats = await Category.aggregate([
      { $match: { userId } },
      { $sort: { name: 1 } },
    ]);
    return res.json(cats);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list categories', error: err.message });
  }
};


