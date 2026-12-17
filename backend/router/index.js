const express = require("express");
const authRouter = require("./authRouter");
const userRouter = require("./userRouter");
const premiumRouter = require("./premiumRouter");
const cartRouter = require("./cartRouter");
const favoriteRouter = require("./favoriteRouter");
const carRouter = require("./carRouter");
const contactRouter = require("./contactRouter");
const carController = require("../controller/carController");
const { authenticate } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/premium", premiumRouter);
router.use("/plans", premiumRouter);
router.use("/cart", cartRouter);
router.use("/favorites", favoriteRouter);
router.use("/cars", carRouter);
router.use("/contacts", contactRouter);
router.get("/brands", carController.getBrands);
/**
 * @swagger
 * /api/brands:
 *   get:
 *     tags: [Cars]
 *     summary: List available brands
 *     responses:
 *       200:
 *         description: Brands
 */
router.post(
  "/upload",
  authenticate,
  upload.array("images", 10),
  carController.uploadImages
);
/**
 * @swagger
 * /api/upload:
 *   post:
 *     tags: [Cars]
 *     summary: Upload listing images
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [images]
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Uploaded image URLs
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */

module.exports = router;
