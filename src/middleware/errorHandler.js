const { HttpError } = require("../lib/errors");
const logger = require("../lib/logger");

function notFoundHandler(req, res) {
  res.status(404).json({ error: { code: "route_not_found", message: `No route ${req.method} ${req.path}` }, requestId: req.id });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { code: "invalid_json", message: "Request body is not valid JSON" }, requestId: req.id });
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: { code: err.code, message: err.message, ...(err.details && { details: err.details }) },
      requestId: req.id,
    });
  }

  logger.error("unhandled_error", { requestId: req.id, error: err.message, stack: err.stack });
  return res.status(500).json({ error: { code: "internal_error", message: "Something went wrong" }, requestId: req.id });
}

module.exports = { notFoundHandler, errorHandler };
