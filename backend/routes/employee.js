const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const employeeOnly = (req, res, next) => {
  if (req.user.role !== 'employee') return res.status(403).json({ message: 'Employee access required' });
  next();
};

// GET my tasks
router.get('/tasks', auth, employeeOnly, async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update task status
router.put('/tasks/:id', auth, employeeOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['Pending', 'In Progress', 'Completed'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, assignedTo: req.user.id },
      { status },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
