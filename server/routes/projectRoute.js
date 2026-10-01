const express = require("express");
const {
	createProject,
	getProject,
	updateProject,
	deleteProject,
} = require("../controllers/projectController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getProject);
router.post("/", protect, createProject);
router.put("/:id", protect, updateProject);
router.delete("/:id", protect, deleteProject);

module.exports = router;
