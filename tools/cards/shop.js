// Runs copies of the shop and takes screenshots of its checkout page.
const { spawn, execFile } = require("node:child_process");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");

const CHROME = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((file) => file && fs.existsSync(file));

const freePort = () =>
  new Promise((resolve, reject) => {
    const probe = net.createServer().once("error", reject).listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

async function startShop(dir) {
  const port = await freePort();
  const child = spawn(process.execPath, ["src/server.js"], {
    cwd: dir, env: { ...process.env, PORT: String(port) }, stdio: "ignore",
  });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    if (child.exitCode !== null) break;
    try {
      if ((await fetch(`${url}/health`)).ok) return { url, stop: () => child.kill() };
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  child.kill();
  throw new Error(`The shop did not start in ${dir}`);
}

async function quote(url, { items, coupon }) {
  const call = async (method, route, body) => {
    const res = await fetch(`${url}/v1/carts${route}`, {
      method, headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error.message);
    return data;
  };
  const { id } = await call("POST", "");
  for (const [sku, quantity] of Object.entries(items)) await call("PUT", `/${id}/items/${sku}`, { quantity });
  if (coupon) await call("PUT", `/${id}/coupon`, { code: coupon });
  return call("POST", `/${id}/quote`, { state: "OR" });
}

const checkoutUrl = (url, { items, coupon }) => {
  const list = Object.entries(items).map(([sku, quantity]) => `${sku}:${quantity}`).join(",");
  return `${url}/?items=${list}&coupon=${coupon ?? ""}&state=OR`;
};

// Returns a data URI. Throws if no browser is available or the page could not be captured.
async function screenshot(url) {
  if (!CHROME) throw new Error("Chrome not found; set CHROME_PATH");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shop-shot-"));
  const file = path.join(dir, "shot.png");
  try {
    await new Promise((resolve) => {
      execFile(CHROME, [
        "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
        `--user-data-dir=${path.join(dir, "profile")}`, "--window-size=620,470", "--force-device-scale-factor=2",
        "--virtual-time-budget=4000", `--screenshot=${file}`, url,
      ], { timeout: 30_000 }, resolve);
    });
    if (!fs.existsSync(file)) throw new Error("Chrome did not produce a screenshot");
    return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

module.exports = { startShop, quote, checkoutUrl, screenshot };
