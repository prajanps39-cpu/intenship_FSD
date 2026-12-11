const express = require("express");
const router = express.Router();

const {
  createTask,
  getAllTasks,
  getMyTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = require("../controller/taskController");

const authmiddle = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.post("/", authmiddle, authorizedrole("admin"), createTask);

router.get("/", authmiddle, authorizedrole("admin"), getAllTasks);

router.get("/my-tasks", authmiddle, getMyTasks);

router.get("/:id", authmiddle, getTaskById);

router.put("/:id", authmiddle, authorizedrole("admin"), updateTask);

router.delete("/:id", authmiddle, authorizedrole("admin"), deleteTask);

router.patch("/:id/status", authmiddle, updateTaskStatus);

module.exports = router;