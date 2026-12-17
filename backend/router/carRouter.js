const express = require("express");
const carController = require("../controller/carController");
const { authenticate } = require("../middleware/authMiddleware");
const { validate } = require("../validation/validation");
const {
  carSchema,
  updateCarSchema,
  carIdSchema,
} = require("../validation/carValidation");

const router = express.Router();

/**
 * @swagger
 * /api/cars:
 *   get:
 *     tags: [Cars]
 *     summary: List cars
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100 }
 *       - in: query
 *         name: brand
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: query
 *         schema: { type: string }
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *       - in: query
 *         name: bodyType
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [newest, price-asc, price-desc] }
 *     responses:
 *       200:
 *         description: Cars
 */
router.get("/", carController.getCars);

/**
 * @swagger
 * /api/cars/{id}:
 *   get:
 *     tags: [Cars]
 *     summary: Get one car
 *     parameters:
 *       - $ref: '#/components/parameters/UuidId'
 *     responses:
 *       200:
 *         description: Car found
 *       404:
 *         description: Car not found
 */
router.get("/:id", validate(carIdSchema, "params"), carController.getCarById);

/**
 * @swagger
 * /api/cars:
 *   post:
 *     tags: [Cars]
 *     summary: Create a car listing
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CarRequest'
 *     responses:
 *       201:
 *         description: Car created
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post("/", authenticate, validate(carSchema), carController.createCar);

/**
 * @swagger
 * /api/cars/{id}:
 *   put:
 *     tags: [Cars]
 *     summary: Update a car listing
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/UuidId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CarUpdateRequest'
 *     responses:
 *       200:
 *         description: Car updated
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: Car not found
 */
router.put(
  "/:id",
  authenticate,
  validate(carIdSchema, "params"),
  validate(updateCarSchema),
  carController.updateCar
);

/**
 * @swagger
 * /api/cars/{id}:
 *   delete:
 *     tags: [Cars]
 *     summary: Delete a car listing
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/UuidId'
 *     responses:
 *       200:
 *         description: Car deleted
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: Car not found
 */
router.delete(
  "/:id",
  authenticate,
  validate(carIdSchema, "params"),
  carController.deleteCar
);

module.exports = router;
