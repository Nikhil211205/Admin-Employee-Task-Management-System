const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

// Middleware: admin only
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  next();
};

// GET all employees
router.get('/employees', auth, adminOnly, async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password');
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT approve employee
router.put('/approve/:id', auth, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isApproved: true });
    res.json({ message: 'Employee approved' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST assign task
router.post('/tasks', auth, adminOnly, async (req, res) => {
  try {
    const { title, description, assignedTo } = req.body;
    if (!title || !assignedTo) return res.status(400).json({ message: 'Title and assignee required' });
    const task = await Task.create({ title, description, assignedTo, assignedBy: req.user.id });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all tasks
router.get('/tasks', auth, adminOnly, async (req, res) => {
  try {
    const tasks = await Task.find().populate('assignedTo', 'name email');
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
