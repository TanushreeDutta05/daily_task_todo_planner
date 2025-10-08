const router = require('express').Router();
const ReminderController = require('../controllers/reminder.controller');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Reminders
 *   description: Reminder management
 */

/**
 * @swagger
 * /reminders:
 *   post:
 *     summary: Set a new reminder for a task
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - taskId
 *               - type
 *             properties:
 *               taskId:
 *                 type: string
 *                 example: 64f9a2c3a5d7e4b21a7a7777
 *               type:
 *                 type: string
 *                 example: email
 *               remindAt:
 *                 type: string
 *                 format: date-time
 *                 example: 2025-09-01T10:00:00Z
 *               repeat:
 *                 type: string
 *                 example: daily
 *     responses:
 *       201:
 *         description: Reminder created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: 64f9a2c3a5d7e4b21a7a8888
 *       400:
 *         description: Missing taskId or type
 *       500:
 *         description: Failed to set reminder
 */
router.post('/', auth, ReminderController.setReminder);

/**
 * @swagger
 * /reminders/{id}:
 *   put:
 *     summary: Edit an existing reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reminder ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 example: push
 *               remindAt:
 *                 type: string
 *                 format: date-time
 *                 example: 2025-09-02T15:30:00Z
 *               repeat:
 *                 type: string
 *                 example: weekly
 *     responses:
 *       200:
 *         description: Reminder updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 userId:
 *                   type: string
 *                 taskId:
 *                   type: string
 *                 type:
 *                   type: string
 *                 remindAt:
 *                   type: string
 *                   format: date-time
 *                 repeat:
 *                   type: string
 *       404:
 *         description: Reminder not found
 *       500:
 *         description: Failed to edit reminder
 */
router.put('/:id', auth, ReminderController.editReminder);

/**
 * @swagger
 * /reminders/{id}:
 *   delete:
 *     summary: Delete a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reminder ID
 *     responses:
 *       204:
 *         description: Reminder deleted successfully
 *       500:
 *         description: Failed to delete reminder
 */
router.delete('/:id', auth, ReminderController.deleteReminder);

module.exports = router;
