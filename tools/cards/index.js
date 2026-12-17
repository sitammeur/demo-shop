// Builds HTML status cards for chat. See "Status cards" in README.md.
const { execFileSync, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { esc, page, badge, check, markdown } = require("./html");
const { startShop, quote, checkoutUrl, screenshot } = require("./shop");

const ROOT = path.join(__dirname, "../..");
const run = (cmd, args, opts) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", ...opts }).trim();
const git = (...args) => run("git", args);
const gh = (...args) => run("gh", args);
const ghJson = (kind, number, fields) => JSON.parse(gh(kind, "view", number, "--json", fields));
const money = (cents) => `$${(cents / 100).toFixed(2)}`;
const when = (iso) => `${new Date(iso).toISOString().slice(0, 16).replace("T", " ")} UTC`;

function save(name, title, body) {
  const dir = path.join(ROOT, ".cards");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${name}.html`);
  fs.writeFileSync(file, page(title, body));
  console.log(file);
}

function issueCard(number) {
  const issue = ghJson("issue", number, "number,title,body,state,author,createdAt,labels");
  const open = issue.state === "OPEN";
  const labels = issue.labels.map((l) => l.name).join(", ");
  save(`issue-${number}`, issue.title, `
${badge(open ? "Open issue" : "Closed issue", open ? "ok" : "done")}
<h2>${esc(issue.title)} <span class="meta">#${issue.number}</span></h2>
<div class="meta">Opened by ${esc(issue.author.login)}, ${when(issue.createdAt)}${labels ? `. Label: ${esc(labels)}` : ""}</div>
<div class="box">${markdown(issue.body)}</div>`);
}

// Carts whose total lands just below, at and just above $50, without and with a $5 coupon.
const CASES = [
  { items: { "BEANS-HOUSE-340": 3 } },
  { items: { "APRON-LINEN-01": 2 } },
  { items: { "MUG-STONE-12": 1, "BEANS-HOUSE-340": 2 } },
  { items: { "MUG-STONE-12": 3 }, coupon: "WELCOME5" },
  { items: { "DRIP-CERAMIC-02": 2 }, coupon: "WELCOME5" },
  { items: { "BEANS-HOUSE-340": 1, "SCALE-DIGI-01": 1 }, coupon: "WELCOME5" },
];
const REPORTED = CASES[4];
const THRESHOLD = 5000;

function option(name, allowed) {
  const value = process.argv[process.argv.indexOf(name) + 1];
  if (!process.argv.includes(name) || !allowed.includes(value)) {
    throw new Error(`Pass the decided rule: ${name} ${allowed.join("|")}`);
  }
  return value;
}

function runTests() {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const res = spawnSync(process.execPath, ["--test", "--test-reporter=tap"], { cwd: ROOT, encoding: "utf8", env });
  const count = (key) => Number(res.stdout.match(new RegExp(`^# ${key} (\\d+)`, "m"))?.[1] ?? 0);
  return { passed: count("pass"), total: count("tests"), ok: res.status === 0 && count("pass") > 0 };
}

async function qaCard(number) {
  const exact = option("--exactly-50", ["free", "paid"]);
  const basis = option("--coupon", ["after", "before"]);
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");
  if (git("status", "--porcelain")) throw new Error("Commit or discard local changes first");
  const commit = git("rev-parse", "--short", "HEAD");
  git("fetch", "-q", "origin", "main");

  const tests = runTests();
  const mainDir = fs.mkdtempSync(path.join(os.tmpdir(), "shop-main-"));
  const shops = [];
  try {
    git("worktree", "add", "-q", "--detach", "--force", mainDir, "origin/main");
    fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(mainDir, "node_modules"));
    const before = await startShop(mainDir);
    shops.push(before);
    const after = await startShop(ROOT);
    shops.push(after);

    const rows = [];
    for (const cart of CASES) {
      const was = await quote(before.url, cart);
      const now = await quote(after.url, cart);
      const measured = basis === "after" ? now.merchandiseCents : now.subtotalCents;
      const free = measured > THRESHOLD || (measured === THRESHOLD && exact === "free");
      const ok = now.shipping.totalCents === (free ? 0 : 599);
      rows.push({ cart, was, now, ok });
    }
    const ship = (q) => (q.shipping.totalCents ? money(q.shipping.totalCents) : "Free");

    let shots;
    try {
      const pictures = [await screenshot(checkoutUrl(before.url, REPORTED)), await screenshot(checkoutUrl(after.url, REPORTED))];
      shots = `<div class="shots">
<figure><figcaption><b>Before</b>, main</figcaption><img alt="Checkout page on main" src="${pictures[0]}"></figure>
<figure><figcaption><b>After</b>, ${esc(branch)}</figcaption><img alt="Checkout page on ${esc(branch)}" src="${pictures[1]}"></figure>
</div>`;
    } catch (err) {
      console.error(`No screenshots: ${err.message}`);
      shots = `<p class="bad">Screenshots unavailable: ${esc(err.message)}</p>`;
    }

    const good = rows.filter((r) => r.ok).length;
    const pass = tests.ok && good === rows.length;
    save(`qa-${number}`, `QA for issue ${number}`, `
${badge(pass ? "QA passed" : "QA failed", pass ? "ok" : "bad")}
<h2>The reported cart, before and after the fix</h2>
<div class="meta">Issue #${esc(number)}, commit <code>${esc(commit)}</code>. Screenshots of the running shop.</div>
${shots}
<ul class="checks">
${check(tests.ok, `${tests.passed} of ${tests.total} automated tests pass`)}
${check(good === rows.length, `${good} of ${rows.length} live checkout quotes match the decided rule`)}
</ul>
<div class="scroll"><table>
<tr><th>Order total</th><th>Coupon</th><th>Shipping before</th><th>Shipping after</th><th>Result</th></tr>
${rows.map((r) => `<tr><td>${money(r.now.merchandiseCents)}</td><td>${esc(r.cart.coupon ?? "None")}</td><td>${ship(r.was)}</td><td><b>${ship(r.now)}</b></td><td class="${r.ok ? "ok" : "bad"}">${r.ok ? "✓ Pass" : "✗ Fail"}</td></tr>`).join("\n")}
</table></div>
<p class="meta">Rule: exactly $50.00 ${exact === "free" ? "ships free" : "pays shipping"}, measured ${basis} coupons.</p>`);
    if (!pass) process.exitCode = 1;
  } finally {
    shops.forEach((shop) => shop.stop());
    spawnSync("git", ["worktree", "remove", "--force", mainDir], { cwd: ROOT });
    fs.rmSync(mainDir, { recursive: true, force: true });
  }
}

function diffOf(number) {
  const files = gh("pr", "diff", number).split(/^diff --git /m).filter((part) => /^a\/src\//.test(part));
  const lines = files.flatMap((part) => part.split("\n").filter((l) => /^[+-](?![+-]{2} )/.test(l)));
  if (!lines.length) return "";
  const shown = lines.slice(0, 16).map((l) => `<span class="${l[0] === "+" ? "ok" : "bad"}">${esc(l)}</span>`).join("");
  return `<pre>${shown}</pre>${lines.length > 16 ? `<p class="meta">${lines.length - 16} more changed lines in src/</p>` : ""}`;
}

async function prCard(number) {
  const fields = "number,title,state,author,headRefName,mergedAt,mergedBy,mergeCommit,additions,deletions,files,statusCheckRollup,closingIssuesReferences";
  const pr = ghJson("pr", number, fields);
  const merged = pr.state === "MERGED";
  const ci = pr.statusCheckRollup.map((c) => c.conclusion || c.state || c.status);
  const ciOk = ci.length > 0 && ci.every((c) => c === "SUCCESS");
  const ciText = ciOk ? "CI passed on GitHub" : `CI on GitHub: ${ci.join(", ").toLowerCase() || "no result yet"}`;

  const checks = [check(ciOk, ciText)];
  if (merged) {
    const sha = pr.mergeCommit.oid;
    const status = JSON.parse(gh("api", `repos/{owner}/{repo}/compare/${sha}...main`)).status;
    const inMain = ["identical", "ahead"].includes(status);
    checks.push(check(inMain, `Commit ${sha.slice(0, 7)} is on main`));
    for (const { number: issue } of pr.closingIssuesReferences) {
      let state;
      // GitHub closes linked issues a moment after the merge.
      for (let i = 0; i < 10; i++) {
        state = ghJson("issue", String(issue), "state").state;
        if (state === "CLOSED") break;
        await new Promise((r) => setTimeout(r, 2000));
      }
      checks.push(check(state === "CLOSED", `Issue #${issue} is ${state.toLowerCase()}`));
    }
  }
  const label = merged ? "Merged" : pr.state === "OPEN" ? "Open pull request" : "Closed without merging";
  const meta = merged
    ? `Merged into main by ${esc(pr.mergedBy.login)}, ${when(pr.mergedAt)}`
    : `<code>${esc(pr.headRefName)}</code> into <code>main</code>, by ${esc(pr.author.login)}`;
  save(`pr-${number}`, pr.title, `
${badge(label, merged ? "done" : pr.state === "OPEN" ? "ok" : "bad")}
<h2>${esc(pr.title)} <span class="meta">#${pr.number}</span></h2>
<div class="meta">${meta}</div>
<ul class="checks">${checks.join("")}</ul>
<div class="box"><h3>${pr.files.length} ${pr.files.length === 1 ? "file" : "files"} changed, <span class="ok">+${pr.additions}</span> <span class="bad">−${pr.deletions}</span></h3>
${pr.files.map((f) => `<div><code>${esc(f.path)}</code></div>`).join("")}${diffOf(number)}</div>`);
}

const commands = { issue: issueCard, qa: qaCard, pr: prCard };
(async () => {
  const [command, number] = process.argv.slice(2);
  if (!Object.hasOwn(commands, command) || !/^\d+$/.test(number ?? "")) {
    throw new Error("Usage: node tools/cards issue|qa|pr <number>");
  }
  await commands[command](number);
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 2;
});
