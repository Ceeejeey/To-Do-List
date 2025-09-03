const express = require('express');
const router = express.Router();
const { createTask, getTasks, updateTask, deleteTask } = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes with authentication middleware
router.use(authMiddleware);

// Task routes
router.post('/', createTask); // Create a new task
router.get('/', getTasks); // Get all tasks for the user
router.patch('/:id', updateTask); // Update a task (e.g., mark as completed)
router.delete('/:id', deleteTask); // Delete a task

module.exports = router;