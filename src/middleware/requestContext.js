const { randomUUID } = require("node:crypto");
const logger = require("../lib/logger");

// Attaches a request id (reusing an upstream X-Request-Id if present) and logs each request.
function requestContext(req, res, next) {
  const incoming = req.get("x-request-id");
  req.id = incoming && incoming.length <= 128 ? incoming : randomUUID();
  res.set("X-Request-Id", req.id);

  const started = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
    logger.info("request", {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 10) / 10,
    });
  });
  next();
}

module.exports = requestContext;
