const mongoose = require("mongoose");

const PRIORITIES = ["low", "medium", "high", "critical"];
const STATUSES = ["pending", "in_progress", "completed"];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    priority: { type: String, enum: PRIORITIES, default: "medium" },
    status: { type: String, enum: STATUSES, default: "pending" },
    due_date: { type: Date, default: null },
    estimated_hours: { type: Number, default: null },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const Task = mongoose.model("Task", taskSchema);
Task.PRIORITIES = PRIORITIES;
Task.STATUSES = STATUSES;

module.exports = Task;
