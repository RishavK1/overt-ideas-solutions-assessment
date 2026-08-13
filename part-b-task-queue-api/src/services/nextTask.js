const Task = require("../models/task.model");

const PRIORITY_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1 };

function compareDueDates(a, b) {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return new Date(a) - new Date(b);
}

function rank(a, b) {
  const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (priorityDiff !== 0) return priorityDiff;

  const dueDiff = compareDueDates(a.due_date, b.due_date);
  if (dueDiff !== 0) return dueDiff;

  return new Date(a.created_at) - new Date(b.created_at);
}

async function findNextTask() {
  const pending = await Task.find({ status: "pending" }).lean();
  if (pending.length === 0) return null;

  return pending.sort(rank)[0];
}

module.exports = { findNextTask, rank };
