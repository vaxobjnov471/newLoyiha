const { Contact } = require("../models");

async function submitContact(req, res, next) {
  try {
    const message = await Contact.create(req.body);
    return res.status(201).json({
      message: {
        id: message.id,
        status: message.status,
        createdAt: message.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { submitContact };
