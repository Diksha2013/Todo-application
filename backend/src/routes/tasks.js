const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');

// Every route below requires a signed-in user.
router.use(auth);

// A malformed id can never match a task, so treat it as "not found".
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Task not found' });
  next();
});

const PRIORITIES = ['low', 'medium', 'high'];
const RANK = { high: 0, medium: 1, low: 2 };
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseTask(body, partial = false) {
  const data = {};
  const errors = [];

  if (!partial || body.title !== undefined) {
    const title = String(body.title || '').trim();
    if (!title) errors.push('Title is required');
    else if (title.length > 120) errors.push('Title must be 120 characters or fewer');
    else data.title = title;
  }
  if (body.description !== undefined) {
    const description = String(body.description).trim();
    if (description.length > 1000) errors.push('Description must be 1000 characters or fewer');
    else data.description = description;
  }
  if (!partial || body.priority !== undefined) {
    const priority = body.priority || 'medium';
    if (!PRIORITIES.includes(priority)) errors.push('Priority must be low, medium or high');
    else data.priority = priority;
  }
  if (!partial || body.dueDate !== undefined) {
    const due = new Date(body.dueDate);
    if (!body.dueDate || Number.isNaN(due.getTime())) errors.push('Enter a valid due date and time');
    else data.dueDate = due;
  }
  return { data, errors };
}

// Every query is scoped to the signed-in user with { owner: req.user.id }.
function statusFilter(status, now) {
  switch (status) {
    case 'pending': return { completed: false };
    case 'completed': return { completed: true };
    case 'overdue': return { completed: false, dueDate: { $lt: now } };
    case 'upcoming': return { completed: false, dueDate: { $gte: now } };
    default: return {};
  }
}

router.get(
  '/stats',
  wrap(async (req, res) => {
    const now = new Date();
    const owner = req.user.id;
    const [all, pending, completed, overdue, upcoming] = await Promise.all(
      ['all', 'pending', 'completed', 'overdue', 'upcoming'].map((s) =>
        Task.countDocuments({ owner, ...statusFilter(s, now) })
      )
    );
    res.json({ all, pending, completed, overdue, upcoming });
  })
);

router.get(
  '/',
  wrap(async (req, res) => {
    const { status, priority, search, sort } = req.query;
    const query = { owner: req.user.id, ...statusFilter(status, new Date()) };

    if (PRIORITIES.includes(priority)) query.priority = priority;
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim().slice(0, 100)), 'i');
      query.$or = [{ title: rx }, { description: rx }];
    }

    const sortBy = sort === 'newest' ? { createdAt: -1 } : { dueDate: 1 };
    let tasks = await Task.find(query).sort(sortBy);
    if (sort === 'priority') {
      tasks = tasks.sort((a, b) => RANK[a.priority] - RANK[b.priority] || a.dueDate - b.dueDate);
    }
    res.json({ tasks });
  })
);

router.post(
  '/',
  wrap(async (req, res) => {
    const { data, errors } = parseTask(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    // owner always comes from the verified token, never from the request body.
    const task = await Task.create({ ...data, owner: req.user.id });
    res.status(201).json({ task });
  })
);

router.get(
  '/:id',
  wrap(async (req, res) => {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  })
);

router.put(
  '/:id',
  wrap(async (req, res) => {
    const { data, errors } = parseTask(req.body, true);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, data, {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  })
);

router.patch(
  '/:id/complete',
  wrap(async (req, res) => {
    const completed = Boolean(req.body.completed);
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { completed, completedAt: completed ? new Date() : null },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  })
);

router.delete(
  '/:id',
  wrap(async (req, res) => {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  })
);

module.exports = router;
