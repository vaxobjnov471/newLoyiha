const express = require("express");
const premiumController = require("../controller/premiumController");
const { authenticate } = require("../middleware/authMiddleware");
const { validate } = require("../validation/validation");
const { subscribeSchema } = require("../validation/premiumValidation");

const router = express.Router();

/**
 * @swagger
 * /api/premium:
 *   get:
 *     tags: [Premium]
 *     summary: List premium plans
 *     responses:
 *       200:
 *         description: Premium plans
 */
router.get("/", premiumController.getPlans);

/**
 * @swagger
 * /api/plans:
 *   get:
 *     tags: [Premium]
 *     summary: List plans (frontend-compatible alias)
 *     responses:
 *       200:
 *         description: Premium plans
 */

/**
 * @swagger
 * /api/premium/me:
 *   get:
 *     tags: [Premium]
 *     summary: Get the current user's premium subscription
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription status
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get("/me", authenticate, premiumController.getMyPremium);

/**
 * @swagger
 * /api/premium/subscribe:
 *   post:
 *     tags: [Premium]
 *     summary: Subscribe to a plan
 *     description: Paid plans require a configured payment provider and do not simulate payment.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PremiumSubscribeRequest'
 *     responses:
 *       201:
 *         description: Free plan activated or paid subscription created
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       503:
 *         description: Payment provider is not configured
 */
router.post(
  "/subscribe",
  authenticate,
  validate(subscribeSchema),
  premiumController.subscribe
);

/**
 * @swagger
 * /api/plans/subscribe:
 *   post:
 *     tags: [Premium]
 *     summary: Subscribe through the frontend-compatible alias
 *     description: Paid plans require a configured payment provider; payment is never simulated.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PremiumSubscribeRequest'
 *     responses:
 *       201:
 *         description: Free plan activated
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       503:
 *         description: Payment provider is not configured
 */

module.exports = router;
