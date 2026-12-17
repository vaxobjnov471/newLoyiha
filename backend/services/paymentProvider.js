const HttpError = require("../utils/httpError");

async function createPayment() {
  throw new HttpError(
    503,
    "PAYMENT_PROVIDER_NOT_CONFIGURED",
    "Paid subscriptions require a configured payment provider."
  );
}

module.exports = { createPayment };
