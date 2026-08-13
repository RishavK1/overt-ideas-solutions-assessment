const express = require("express");
const controller = require("../controllers/task.controller");
const { validateBody } = require("../middleware/validate");
const { createTaskSchema, updateStatusSchema } = require("../validators/task.validator");

const router = express.Router();

router.get("/next", controller.nextTask);
router.get("/", controller.listTasks);
router.post("/", validateBody(createTaskSchema), controller.createTask);
router.patch("/:id/status", validateBody(updateStatusSchema), controller.updateStatus);
router.delete("/:id", controller.deleteTask);

module.exports = router;
