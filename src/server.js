const config = require("./config");
const logger = require("./lib/logger");
const { createApp } = require("./app");

const server = createApp().listen(config.port, () => {
  logger.info("server_started", { port: config.port, env: config.env });
});

function shutdown(signal) {
  logger.info("server_stopping", { signal });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
