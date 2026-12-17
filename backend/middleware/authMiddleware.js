const jwt = require("jsonwebtoken");
const { User, RevokedToken } = require("../models");
const { verifyAccessToken } = require("../utils/tokens");
const HttpError = require("../utils/httpError");

function getBearerToken(req) {
  const header = req.get("authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7).trim() || null;
}

async function authenticate(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) {
      throw new HttpError(401, "UNAUTHORIZED", "Authentication is required.");
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new HttpError(401, "TOKEN_EXPIRED", "Your session has expired.");
      }
      throw new HttpError(401, "INVALID_TOKEN", "The access token is invalid.");
    }

    const revoked = await RevokedToken.findOne({
      where: { jti: payload.jti },
      attributes: ["id"],
    });
    if (revoked) {
      throw new HttpError(401, "TOKEN_REVOKED", "The access token is revoked.");
    }

    const user = await User.findByPk(payload.sub);
    if (!user) {
      throw new HttpError(401, "USER_NOT_FOUND", "User no longer exists.");
    }

    req.user = user;
    req.auth = { token, payload };
    next();
  } catch (error) {
    next(error);
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new HttpError(403, "FORBIDDEN", "You do not have permission.")
      );
    }
    return next();
  };
}

module.exports = { authenticate, authorizeRoles };
