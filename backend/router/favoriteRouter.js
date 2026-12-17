const express = require("express");
const favoriteController = require("../controller/favoriteController");
const { authenticate } = require("../middleware/authMiddleware");
const { validate } = require("../validation/validation");
const {
  favoriteSchema,
  favoriteIdSchema,
} = require("../validation/favoriteValidation");

const router = express.Router();
router.use(authenticate);

/**
 * @swagger
 * /api/favorites:
 *   get:
 *     tags: [Favorites]
 *     summary: Get the authenticated user's favorites
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Favorites
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get("/", favoriteController.getFavorites);

/**
 * @swagger
 * /api/favorites:
 *   post:
 *     tags: [Favorites]
 *     summary: Add a car to favorites
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FavoriteRequest'
 *     responses:
 *       201:
 *         description: Favorite added
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Car not found
 */
router.post("/", validate(favoriteSchema), favoriteController.addFavorite);

/**
 * @swagger
 * /api/favorites/{id}:
 *   delete:
 *     tags: [Favorites]
 *     summary: Remove a favorite
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/UuidId'
 *     responses:
 *       200:
 *         description: Favorite removed
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Favorite not found
 */
router.delete(
  "/:id",
  validate(favoriteIdSchema, "params"),
  favoriteController.removeFavorite
);

/**
 * @swagger
 * /api/favorites/add:
 *   post:
 *     tags: [Favorites]
 *     summary: Frontend-compatible add-favorite endpoint
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FavoriteRequest'
 *     responses:
 *       201:
 *         description: Favorites updated
 */
router.post("/add", validate(favoriteSchema), favoriteController.addFavorite);

/**
 * @swagger
 * /api/favorites/toggle:
 *   post:
 *     tags: [Favorites]
 *     summary: Toggle a car in favorites
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FavoriteRequest'
 *     responses:
 *       200:
 *         description: Favorites updated
 */
router.post(
  "/toggle",
  validate(favoriteSchema),
  favoriteController.toggleFavorite
);

module.exports = router;
