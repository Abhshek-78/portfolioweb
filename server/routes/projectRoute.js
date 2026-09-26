const express=require("express");
const router=express.Router();
const { createProject, getProject, updateProject, deleteProject } = require('../controllers/projectController');
const protect = require('../middleware/authMiddleware');

router.get('/', getProject);
router.post('/', protect, createProject);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);
module.exports=router;
