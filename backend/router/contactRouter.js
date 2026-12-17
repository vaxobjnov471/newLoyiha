const express = require("express");
const contactController = require("../controller/contactController");
const { validate } = require("../validation/validation");
const { contactSchema } = require("../validation/contactValidation");

const router = express.Router();

/**
 * @swagger
 * /api/contacts:
 *   post:
 *     tags: [Contacts]
 *     summary: Submit a contact message
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContactRequest'
 *     responses:
 *       201:
 *         description: Message submitted
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post("/", validate(contactSchema), contactController.submitContact);

module.exports = router;
