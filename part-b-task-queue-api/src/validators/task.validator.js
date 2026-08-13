const { z } = require("zod");
const Task = require("../models/task.model");

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "title is required"),
  priority: z.enum(Task.PRIORITIES).optional(),
  status: z.enum(Task.STATUSES).optional(),
  due_date: z.coerce.date().optional(),
  estimated_hours: z.number().positive().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(Task.STATUSES),
});

module.exports = { createTaskSchema, updateStatusSchema };
