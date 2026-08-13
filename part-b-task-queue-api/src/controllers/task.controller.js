const Task = require("../models/task.model");
const { findNextTask } = require("../services/nextTask");

async function createTask(req, res, next) {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

async function listTasks(req, res, next) {
  try {
    const { status } = req.query;

    if (status && !Task.STATUSES.includes(status)) {
      return res.status(400).json({
        error: `Invalid status filter. Expected one of: ${Task.STATUSES.join(", ")}`,
      });
    }

    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? DEFAULT_LIMIT : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ error: "page must be a positive integer" });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      return res.status(400).json({ error: `limit must be a positive integer up to ${MAX_LIMIT}` });
    }

    const filter = status ? { status } : {};

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ created_at: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    res.json({
      data: tasks,
      pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function nextTask(req, res, next) {
  try {
    const task = await findNextTask();

    if (!task) {
      return res.status(404).json({ error: "No pending tasks" });
    }

    res.json(task);
  } catch (err) {
    next(err);
  }
}

module.exports = { createTask, listTasks, updateStatus, deleteTask, nextTask };
