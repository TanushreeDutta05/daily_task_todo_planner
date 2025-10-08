const router = require('express').Router();
const LabelController = require('../controllers/label.controller');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Labels
 *   description: Label management
 */

/**
 * @swagger
 * /labels:
 *   post:
 *     summary: Add a new label
 *     tags: [Labels]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Urgent
 *     responses:
 *       201:
 *         description: Label created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: 64f9a2c3a5d7e4b21a7a5555
 *       500:
 *         description: Failed to add label
 */
router.post('/', auth, LabelController.addLabel);

/**
 * @swagger
 * /labels/{id}:
 *   delete:
 *     summary: Delete a label
 *     tags: [Labels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Label ID
 *     responses:
 *       204:
 *         description: Label deleted successfully
 *       500:
 *         description: Failed to delete label
 */
router.delete('/:id', auth, LabelController.deleteLabel);

/**
 * @swagger
 * /labels:
 *   get:
 *     summary: List all labels for the authenticated user
 *     tags: [Labels]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of labels
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     example: 64f9a2c3a5d7e4b21a7a6666
 *                   userId:
 *                     type: string
 *                   name:
 *                     type: string
 *                     example: Urgent
 *       500:
 *         description: Failed to list labels
 */
router.get('/', auth, LabelController.listLabels);

module.exports = router;
