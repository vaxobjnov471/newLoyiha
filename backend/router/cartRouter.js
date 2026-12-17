const express = require("express");
const cartController = require("../controller/cartController");
const { authenticate } = require("../middleware/authMiddleware");
const { validate } = require("../validation/validation");
const {
  cartItemSchema,
  toggleCartSchema,
  updateCartSchema,
  cartIdSchema,
  checkoutSchema,
} = require("../validation/cartValidation");

const router = express.Router();
router.use(authenticate);

/**
 * @swagger
 * /api/cart:
 *   get:
 *     tags: [Cart]
 *     summary: Get the authenticated user's cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart contents
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get("/", cartController.getCart);

/**
 * @swagger
 * /api/cart:
 *   post:
 *     tags: [Cart]
 *     summary: Add a car to the cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CartItemRequest'
 *     responses:
 *       201:
 *         description: Cart updated
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Car not found
 */
router.post("/", validate(cartItemSchema), cartController.addToCart);

/**
 * @swagger
 * /api/cart/{id}:
 *   put:
 *     tags: [Cart]
 *     summary: Update cart item quantity
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/UuidId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity: { type: integer, minimum: 1, maximum: 99 }
 *     responses:
 *       200:
 *         description: Cart updated
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Cart item not found
 */
router.put(
  "/:id",
  validate(cartIdSchema, "params"),
  validate(updateCartSchema),
  cartController.updateCartItem
);

/**
 * @swagger
 * /api/cart/{id}:
 *   delete:
 *     tags: [Cart]
 *     summary: Remove a cart item
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/UuidId'
 *     responses:
 *       200:
 *         description: Cart updated
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Cart item not found
 */
router.delete(
  "/:id",
  validate(cartIdSchema, "params"),
  cartController.removeCartItem
);

/**
 * @swagger
 * /api/cart:
 *   delete:
 *     tags: [Cart]
 *     summary: Clear the cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.delete("/", cartController.clearCart);

/**
 * @swagger
 * /api/cart/add:
 *   post:
 *     tags: [Cart]
 *     summary: Frontend-compatible add-to-cart endpoint
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CartItemRequest'
 *     responses:
 *       201:
 *         description: Cart updated
 */
router.post("/add", validate(cartItemSchema), cartController.addToCart);

/**
 * @swagger
 * /api/cart/toggle:
 *   post:
 *     tags: [Cart]
 *     summary: Toggle a car in the cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [carId]
 *             properties:
 *               carId: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Cart updated
 */
router.post(
  "/toggle",
  validate(toggleCartSchema),
  cartController.toggleCart
);

/**
 * @swagger
 * /api/cart/checkout:
 *   post:
 *     tags: [Cart]
 *     summary: Create a pending cart order
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CheckoutRequest'
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post(
  "/checkout",
  validate(checkoutSchema),
  cartController.checkoutCart
);

module.exports = router;
