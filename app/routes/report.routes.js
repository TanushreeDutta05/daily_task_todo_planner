const router = require('express').Router();
const ReportController = require('../controllers/report.controller');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Reports and insights
 */

/**
 * @swagger
 * /reports/summary:
 *   get:
 *     summary: Get task summary for a specific period
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [day, week]
 *           default: day
 *         description: Period to summarize (day or week)
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Base date (defaults to today)
 *     responses:
 *       200:
 *         description: Task summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   example: 12
 *                 completed:
 *                   type: integer
 *                   example: 7
 *                 pending:
 *                   type: integer
 *                   example: 5
 *       500:
 *         description: Failed to fetch summary
 */
router.get('/summary', auth, ReportController.taskSummary);

/**
 * @swagger
 * /reports/stats:
 *   get:
 *     summary: Get overall task statistics
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Task statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   example: 50
 *                 completed:
 *                   type: integer
 *                   example: 35
 *                 completionRate:
 *                   type: number
 *                   format: float
 *                   example: 0.7
 *                 avgCompletionHours:
 *                   type: number
 *                   format: float
 *                   nullable: true
 *                   example: 5.25
 *       500:
 *         description: Failed to fetch stats
 */
router.get('/stats', auth, ReportController.taskStats);

/**
 * @swagger
 * /reports/email-summary:
 *   post:
 *     summary: Send daily task summary to user's email
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Email sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Email sent
 *       500:
 *         description: Failed to send email summary
 */
router.post('/email-summary', auth, ReportController.emailSummary);

module.exports = router;
