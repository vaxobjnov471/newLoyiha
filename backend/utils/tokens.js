const jwt = require("jsonwebtoken");
const crypto = require("crypto");

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("Missing required environment variable: JWT_SECRET");
  }
  return process.env.JWT_SECRET;
}

function createAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      issuer: process.env.JWT_ISSUER || "avtouz-api",
      audience: process.env.JWT_AUDIENCE || "avtouz-client",
      jwtid: crypto.randomUUID(),
    }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret(), {
    issuer: process.env.JWT_ISSUER || "avtouz-api",
    audience: process.env.JWT_AUDIENCE || "avtouz-client",
  });
}

module.exports = { createAccessToken, verifyAccessToken };
