const { Op } = require("sequelize");
const { Car, CarImage, User, sequelize } = require("../models");
const { getPagination } = require("../utils/pagination");
const HttpError = require("../utils/httpError");

function serializeCar(car) {
  if (!car) return null;
  const value = car.toJSON();
  value.price = Number(value.price);
  value.id = String(value.id);
  value.sellerId = value.sellerId == null ? null : String(value.sellerId);
  if (value.seller?.id != null) value.seller.id = String(value.seller.id);

  let description = value.description;
  if (typeof description === "string") {
    try {
      description = JSON.parse(description);
    } catch {
      description = { uz: description, en: description };
    }
  }
  value.description =
    description && typeof description === "object"
      ? description
      : { uz: "", en: "" };
  value.images = (value.carImages || []).map((image) => image.url);
  delete value.carImages;
  return value;
}

function parseDescription(description) {
  if (typeof description !== "string") {
    return description || { uz: "", en: "" };
  }

  try {
    return JSON.parse(description);
  } catch {
    return { uz: description, en: description };
  }
}

function buildCarPayload(body, sellerId) {
  return {
    sellerId,
    brand: body.brand,
    model: body.model,
    title: body.title || `${body.brand} ${body.model}`,
    year: body.year,
    price: body.price,
    mileage: body.mileage,
    fuel: body.fuel,
    transmission: body.transmission,
    bodyType: body.bodyType,
    color: body.color,
    city: body.city,
    address: body.address || null,
    landmark: body.landmark || null,
    contactPhone: body.contactPhone || null,
    contactName: body.contactName || null,
    contactMethods: body.contactMethods,
    negotiable: body.negotiable,
    exchangePossible: body.exchangePossible,
    description: JSON.stringify({
      uz: body.descriptionUz,
      en: body.descriptionEn,
    }),
  };
}

async function getCars(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const where = {};

    if (req.query.brand) where.brand = req.query.brand;
    if (req.query.city) where.city = req.query.city;
    if (req.query.fuel) where.fuel = req.query.fuel;
    if (req.query.transmission) where.transmission = req.query.transmission;
    if (req.query.maxPrice) where.price = { [Op.lte]: req.query.maxPrice };
    const searchTerm = req.query.q || req.query.query;
    if (req.query.bodyType) where.bodyType = req.query.bodyType;
    if (req.query.minPrice) {
      where.price = {
        ...(where.price || {}),
        [Op.gte]: req.query.minPrice,
      };
    }
    if (searchTerm) {
      where[Op.or] = [
        { brand: { [Op.iLike]: `%${searchTerm}%` } },
        { model: { [Op.iLike]: `%${searchTerm}%` } },
        { title: { [Op.iLike]: `%${searchTerm}%` } },
      ];
    }

    let order = [["createdAt", "DESC"]];
    if (req.query.sort === "price-asc") order = [["price", "ASC"]];
    if (req.query.sort === "price-desc") order = [["price", "DESC"]];

    const result = await Car.findAndCountAll({
      where,
      include: [
        { model: User, as: "seller", attributes: ["id", "name", "phone"] },
        { model: CarImage, as: "carImages" },
      ],
      limit,
      offset,
      order,
    });

    return res.status(200).json({
      cars: result.rows.map(serializeCar),
      pagination: {
        page,
        limit,
        total: result.count,
        pages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getCarById(req, res, next) {
  try {
    const car = await Car.findByPk(req.params.id, {
      include: [
        { model: User, as: "seller", attributes: ["id", "name", "phone"] },
        { model: CarImage, as: "carImages" },
      ],
    });
    if (!car) {
      throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
    }

    return res.status(200).json({ car: serializeCar(car) });
  } catch (error) {
    return next(error);
  }
}

async function getBrands(req, res, next) {
  try {
    const brands = await Car.findAll({
      attributes: [
        "brand",
        [Car.sequelize.fn("COUNT", Car.sequelize.col("id")), "count"],
      ],
      group: ["brand"],
      order: [["brand", "ASC"]],
      raw: true,
    });

    return res.status(200).json({
      brands: brands.map((item) => ({
        name: item.brand,
        count: Number(item.count),
      })),
    });
  } catch (error) {
    return next(error);
  }
}

async function createCar(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const car = await Car.create(buildCarPayload(req.body, req.user.id), {
      transaction,
    });
    await CarImage.bulkCreate(
      req.body.images.map((url) => ({ carId: car.id, url })),
      { transaction }
    );
    await transaction.commit();

    await car.reload({
      include: [
        { model: User, as: "seller", attributes: ["id", "name", "phone"] },
        { model: CarImage, as: "carImages" },
      ],
    });
    return res.status(201).json({ car: serializeCar(car) });
  } catch (error) {
    await transaction.rollback();
    return next(error);
  }
}

async function updateCar(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const car = await Car.findByPk(req.params.id, { transaction });
    if (!car) {
      throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
    }
    if (req.user.role !== "admin" && car.sellerId !== req.user.id) {
      throw new HttpError(403, "FORBIDDEN", "You cannot update this car.");
    }

    const description = parseDescription(car.description);
    await car.update(
      buildCarPayload(
        {
          brand: car.brand,
          model: car.model,
          title: car.title,
          year: car.year,
          price: car.price,
          mileage: car.mileage,
          fuel: car.fuel,
          transmission: car.transmission,
          bodyType: car.bodyType,
          color: car.color,
          city: car.city,
          address: car.address,
          landmark: car.landmark,
          contactPhone: car.contactPhone,
          contactName: car.contactName,
          contactMethods: car.contactMethods,
          negotiable: car.negotiable,
          exchangePossible: car.exchangePossible,
          descriptionUz: description.uz,
          descriptionEn: description.en,
          ...req.body,
        },
        car.sellerId
      ),
      { transaction }
    );
    if (req.body.images) {
      await CarImage.destroy({
        where: { carId: car.id },
        transaction,
      });
      await CarImage.bulkCreate(
        req.body.images.map((url) => ({ carId: car.id, url })),
        { transaction }
      );
    }
    await transaction.commit();

    await car.reload({
      include: [
        { model: User, as: "seller", attributes: ["id", "name", "phone"] },
        { model: CarImage, as: "carImages" },
      ],
    });
    return res.status(200).json({ car: serializeCar(car) });
  } catch (error) {
    await transaction.rollback();
    return next(error);
  }
}

async function deleteCar(req, res, next) {
  try {
    const car = await Car.findByPk(req.params.id);
    if (!car) {
      throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
    }
    if (req.user.role !== "admin" && car.sellerId !== req.user.id) {
      throw new HttpError(403, "FORBIDDEN", "You cannot delete this car.");
    }

    await car.destroy();
    return res.status(200).json({ message: "Car deleted successfully." });
  } catch (error) {
    return next(error);
  }
}

async function uploadImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      throw new HttpError(400, "NO_FILES", "At least one image is required.");
    }

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    return res.status(201).json({
      urls: req.files.map((file) => `${baseUrl}/uploads/${file.filename}`),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCars,
  getCarById,
  getBrands,
  createCar,
  updateCar,
  deleteCar,
  uploadImages,
};
