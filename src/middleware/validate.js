// Small request validators. Each throws a 400 HttpError with a field-level message.
const { badRequest } = require("../lib/errors");

const US_STATES = new Set(
  ("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH " +
    "NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY").split(" "),
);

function requireString(body, field, { maxLength = 64 } = {}) {
  const value = body?.[field];
  if (typeof value !== "string" || value.trim() === "" || value.length > maxLength) {
    throw badRequest("validation_failed", `"${field}" must be a non-empty string`, { field });
  }
  return value.trim();
}

function requireQuantity(body, field = "quantity") {
  const value = body?.[field];
  if (!Number.isInteger(value) || value < 1) {
    throw badRequest("validation_failed", `"${field}" must be a positive integer`, { field });
  }
  return value;
}

function requireState(body, field = "state") {
  const value = requireString(body, field, { maxLength: 2 }).toUpperCase();
  if (!US_STATES.has(value)) {
    throw badRequest("validation_failed", `"${field}" must be a US state code`, { field });
  }
  return value;
}

function optionalString(body, field, fallback) {
  return body?.[field] === undefined ? fallback : requireString(body, field);
}

module.exports = { requireString, requireQuantity, requireState, optionalString };
