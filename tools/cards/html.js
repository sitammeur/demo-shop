// Shared look of the cards. Colours come from the chat theme, with fallbacks for a plain browser.
const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const CSS = `
  * { box-sizing:border-box; }
  body { margin:0; color:var(--foreground,#1d2321); font:14px/1.5 var(--font-sans,system-ui,sans-serif); overflow-wrap:anywhere; }
  :root { --ok:#1a7f4e; --bad:#c2392b; --done:#7a4fd0; }
  html.dark { --ok:#4cc38a; --bad:#ff8a7a; --done:#b79bff; }
  h2 { font-size:19px; line-height:1.3; margin:8px 0 4px; }
  h3 { font-size:14px; margin:16px 0 6px; }
  p, ol, ul { margin:4px 0; } ol, ul { padding-left:22px; }
  .meta, figcaption, th { color:var(--muted-foreground,#66706c); }
  .badge { display:inline-block; border:1px solid currentColor; border-radius:99px; padding:2px 11px; font-weight:600; font-size:13px; }
  .ok { color:var(--ok); } .bad { color:var(--bad); } .done { color:var(--done); }
  .box { background:var(--muted,#f0f3f1); border-radius:var(--radius,8px); padding:16px; margin-top:12px; }
  .box > h3:first-child { margin-top:0; }
  .shots { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:14px; margin-top:12px; }
  figure { margin:0; } figcaption { margin-bottom:6px; } figcaption b { color:var(--foreground,#1d2321); }
  img { display:block; width:100%; border:1px solid var(--border,#d8dedb); border-radius:var(--radius,8px); }
  .scroll { overflow-x:auto; }
  table { border-collapse:collapse; width:100%; font-variant-numeric:tabular-nums; }
  th, td { text-align:left; padding:7px 12px 7px 0; border-bottom:1px solid var(--border,#d8dedb); overflow-wrap:normal; }
  th { font-weight:500; }
  .checks { list-style:none; padding:0; margin-top:12px; } .checks li { padding:4px 0; }
  code, pre { font-family:var(--font-mono,ui-monospace,monospace); font-size:12.5px; }
  pre { margin:8px 0 0; white-space:pre-wrap; } pre span { display:block; }
`;

const page = (title, body) =>
  `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head><body>\n${body}\n</body></html>\n`;

const badge = (text, tone) => `<span class="badge ${tone}">${esc(text)}</span>`;
const check = (passed, text) =>
  `<li><b class="${passed ? "ok" : "bad"}">${passed ? "✓" : "✗"}</b> ${esc(text)}</li>`;

// Small, safe subset of Markdown: headings, lists, paragraphs, **bold** and `code`.
function markdown(source) {
  const inline = (text) =>
    esc(text).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const out = [];
  let list = null;
  const close = () => { if (list) out.push(`</${list}>`); list = null; };
  for (const line of String(source ?? "").split(/\r?\n/)) {
    const item = line.match(/^\s*(?:(\d+)\.|[-*])\s+(.*)/);
    const heading = line.match(/^#{1,6}\s+(.*)/);
    if (item) {
      const tag = item[1] ? "ol" : "ul";
      if (list !== tag) { close(); out.push(`<${tag}>`); list = tag; }
      out.push(`<li>${inline(item[2])}</li>`);
      continue;
    }
    close();
    if (heading) out.push(`<h3>${inline(heading[1])}</h3>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  close();
  return out.join("\n");
}

module.exports = { esc, page, badge, check, markdown };
