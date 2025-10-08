const router = require('express').Router();
const TaskController = require('../controllers/task.controller');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task management
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Add task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string, example: "Finish report" }
 *               description: { type: string, example: "Complete and send the weekly report" }
 *               priority: { type: string, enum: [Low, Medium, High], example: "High" }
 *               dueAt: { type: string, format: date-time, example: "2025-09-01T10:00:00Z" }
 *               categoryId: { type: string, example: "64f1c2a5b1234567890abcd1" }
 *               labelIds: { type: array, items: { type: string }, example: ["64f1c2a5b1234567890abcd2"] }
 *     responses:
 *       201:
 *         description: Task created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id: { type: string, example: "64f1c2a5b1234567890abcd3" }
 *       400:
 *         description: Title is required
 *       500:
 *         description: Failed to add task
 */
router.post('/', auth, TaskController.addTask);

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Edit task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string, example: "Finish draft report" }
 *               priority: { type: string, enum: [Low, Medium, High], example: "Medium" }
 *     responses:
 *       200:
 *         description: Task updated
 *       404:
 *         description: Task not found
 *       500:
 *         description: Failed to edit task
 */
router.put('/:id', auth, TaskController.editTask);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Task deleted
 *       500:
 *         description: Failed to delete task
 */
router.delete('/:id', auth, TaskController.deleteTask);

/**
 * @swagger
 * /tasks/{id}/complete:
 *   post:
 *     summary: Mark task as completed
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Task marked completed
 *       404:
 *         description: Task not found
 *       500:
 *         description: Failed to mark completed
 */
router.post('/:id/complete', auth, TaskController.markCompleted);

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: List tasks with filters
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: due
 *         schema: { type: string, enum: [today, tomorrow, week] }
 *         description: Filter by due date
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [Pending, Completed] }
 *         description: Filter by status
 *       - in: query
 *         name: categoryId
 *         schema: { type: string }
 *       - in: query
 *         name: labels
 *         schema: { type: string }
 *         description: Comma-separated label IDs
 *     responses:
 *       200:
 *         description: List of tasks
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id: { type: string }
 *                   title: { type: string }
 *                   status: { type: string }
 *                   dueAt: { type: string, format: date-time }
 *                   priority: { type: string }
 *                   categoryId: { type: string }
 *                   labelIds: { type: array, items: { type: string } }
 *       500:
 *         description: Failed to list tasks
 */
router.get('/', auth, TaskController.listTasks);

/**
 * @swagger
 * /tasks/reorder:
 *   post:
 *     summary: Reorder tasks
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               order:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id: { type: string }
 *                     order: { type: number }
 *             example:
 *               order:
 *                 - { id: "64f1c2a5b1234567890abcd1", order: 1 }
 *                 - { id: "64f1c2a5b1234567890abcd2", order: 2 }
 *     responses:
 *       200:
 *         description: Reordered
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 updated: { type: number, example: 2 }
 *       500:
 *         description: Failed to reorder tasks
 */
router.post('/reorder', auth, TaskController.reorderTasks);

module.exports = router;
