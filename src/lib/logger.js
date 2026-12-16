// Minimal structured logger: one JSON object per line on stdout.

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;
// Quiet under `node --test` (which sets NODE_TEST_CONTEXT) or NODE_ENV=test.
const silent = process.env.NODE_ENV === "test" || Boolean(process.env.NODE_TEST_CONTEXT);

function log(level, message, fields = {}) {
  if (silent || LEVELS[level] < threshold) return;
  const entry = { time: new Date().toISOString(), level, message, ...fields };
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

module.exports = {
  debug: (message, fields) => log("debug", message, fields),
  info: (message, fields) => log("info", message, fields),
  warn: (message, fields) => log("warn", message, fields),
  error: (message, fields) => log("error", message, fields),
};
