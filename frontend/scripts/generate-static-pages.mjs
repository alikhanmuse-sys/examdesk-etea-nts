// Generates crawlable static copies of the public information pages
// (frontend/public/*.html) from src/content/pages.js, plus robots.txt
// and sitemap.xml. Run after editing page content:
//   npm run generate:pages
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAGE_ORDER, PAGES } from "../src/content/pages.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, "..", "public");
const BASE = "https://alikhanmuse-sys.github.io/examdesk-etea-nts/";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

// [label](url) -> anchor; internal #/page links become page.html so the
// static copies link among themselves.
function rich(text) {
  return esc(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const internal = url.match(/^#\/([a-z]+)$/);
    if (internal) return `<a href="${internal[1]}.html">${label}</a>`;
    return `<a href="${url}" target="_blank" rel="noreferrer">${label}</a>`;
  });
}

const CSS = `
:root{--navy:#0b1b36;--navy2:#12294f;--blue:#2563eb;--ink:#0f2040;--soft:#51617d;--line:#d4deeb;--surface2:#f4f7fb}
*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;color:var(--ink);line-height:1.65;background:#fff}
a{color:#1d4ed8;font-weight:650}
.container{width:100%;max-width:1180px;margin:0 auto;padding:0 24px}
header{position:sticky;top:0;background:rgba(255,255,255,.97);border-bottom:1px solid var(--line);z-index:10}
.header-inner{display:flex;align-items:center;gap:20px;min-height:72px;flex-wrap:wrap;padding-top:8px;padding-bottom:8px}
.brand{display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--ink)}
.mark{display:grid;grid-template-columns:repeat(2,14px);gap:3px}
.mark span{width:14px;height:14px;border:2.5px solid var(--navy);border-radius:4px}
.mark span.f{background:var(--blue);border-color:var(--blue)}
.mark span.g{background:#0d9488;border-color:#0d9488}
.brand b{font-size:25px;letter-spacing:-.03em;color:var(--navy);display:block;line-height:1}
.brand small{color:var(--soft);font-weight:600}
nav.main{margin-left:auto;display:flex;gap:4px;flex-wrap:wrap}
nav.main a{color:var(--soft);text-decoration:none;font-weight:650;padding:8px 10px;border-radius:8px}
nav.main a:hover{background:var(--surface2);color:var(--navy)}
nav.main a.cta{background:var(--blue);color:#fff;padding:9px 16px}
.hero{color:#fff;padding:58px 0 52px;background:radial-gradient(620px 320px at 94% -20%,rgba(37,99,235,.58),transparent 62%),linear-gradient(118deg,var(--navy),#173a6e)}
.eyebrow{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;letter-spacing:2.4px;font-weight:750;color:#8fd8cd;margin:0 0 14px}
.hero h1{font-size:clamp(36px,4.4vw,54px);line-height:1.05;margin:0 0 16px;letter-spacing:-.02em}
.hero p.intro{color:#c7d5ec;font-size:18px;max-width:860px;margin:0}
.hero p.intro a{color:#9fd8cf}
main .container{padding-top:42px;padding-bottom:56px}
article{max-width:820px}
section{padding:26px 0;border-bottom:1px solid var(--line)}
section:first-child{padding-top:0}section:last-child{border-bottom:0}
h2{font-size:27px;margin:0 0 12px;letter-spacing:-.02em}
p,li{color:#33445f;font-size:16.5px;line-height:1.75}
ul{display:grid;gap:8px;padding-left:22px}
.more{margin-top:40px;border:1px solid var(--line);border-radius:14px;background:var(--surface2);padding:22px;max-width:820px}
.more h2{font-size:19px}.more nav{display:flex;gap:16px;flex-wrap:wrap}
footer{background:var(--navy);color:#c7d5ec;padding:52px 0 0;margin-top:0}
.footer-grid{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:40px;padding-bottom:38px}
footer h3{color:#fff;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;letter-spacing:1.8px;margin:4px 0 12px}
footer a{color:#c7d5ec;text-decoration:none;font-weight:600;display:block;padding:5px 0}
footer a:hover{color:#fff}
footer .logic a{display:inline;color:#8fd8cd}
.bottom{border-top:1px solid rgba(255,255,255,.16);padding:20px 0 24px;font-size:13.5px;display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}
.bottom a{display:inline;color:#8fd8cd}
@media(max-width:760px){.footer-grid{grid-template-columns:1fr}nav.main{margin-left:0}}
`;

function header() {
  return `<header><div class="container header-inner">
<a class="brand" href="index.html"><span class="mark" aria-hidden="true"><span class="f"></span><span></span><span></span><span class="g"></span></span><span><b>ExamDesk</b><small>ETEA Engineering · NTS NAT-I</small></span></a>
<nav class="main" aria-label="Main navigation">
<a href="index.html">Home</a><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a class="cta" href="index.html">Start a mock</a>
</nav></div></header>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `<footer><div class="container">
<div class="footer-grid">
<div><h3>EXAMDESK</h3><p>Protected exam-style mocks, practice quizzes with explanations, OMR practice and instant results for ETEA Engineering and NTS NAT-I.</p>
<p class="logic"><strong style="color:#fff">A project of <a href="https://logicstack.org" target="_blank" rel="noreferrer">LogicStack</a></strong></p></div>
<nav aria-label="Explore"><h3>EXPLORE</h3><a href="index.html">Home</a><a href="about.html">About Us</a><a href="contact.html">Contact Us</a></nav>
<nav aria-label="Legal"><h3>LEGAL</h3><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms of Service</a><a href="disclaimer.html">Disclaimer</a><a href="cookies.html">Cookies Policy</a></nav>
</div>
<div class="bottom"><span>© ${year} ExamDesk. A project of <a href="https://logicstack.org" target="_blank" rel="noreferrer">LogicStack</a>.</span>
<span>Independent preparation platform — not affiliated with ETEA or the National Testing Service.</span></div>
</div></footer>`;
}

function pageHtml(page) {
  const sections = page.sections.map((s) => `<section><h2>${esc(s.h)}</h2>${
    (s.paras || []).map((p) => `<p>${rich(p)}</p>`).join("")
  }${s.list ? `<ul>${s.list.map((i) => `<li>${rich(i)}</li>`).join("")}</ul>` : ""}</section>`).join("\n");
  const more = PAGE_ORDER.filter((s) => s !== page.slug)
    .map((s) => `<a href="${s}.html">${esc(PAGES[s].title)}</a>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(page.title)} — ExamDesk</title>
<meta name="description" content="${esc(page.description)}" />
<link rel="canonical" href="${BASE}${page.slug}.html" />
<style>${CSS}</style>
</head>
<body>
${header()}
<div class="hero"><div class="container">
<p class="eyebrow">EXAMDESK · ETEA ENGINEERING + NTS NAT-I</p>
<h1>${esc(page.title)}</h1>
<p class="intro">${rich(page.intro)}</p>
</div></div>
<main><div class="container">
<article>
${sections}
</article>
<div class="more"><h2>More from ExamDesk</h2><nav>${more}</nav></div>
</div></main>
${footer()}
</body>
</html>
`;
}

await mkdir(publicDir, { recursive: true });
for (const slug of PAGE_ORDER) {
  await writeFile(path.join(publicDir, `${slug}.html`), pageHtml(PAGES[slug]));
  console.log("wrote", `${slug}.html`);
}
await writeFile(path.join(publicDir, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
const urls = ["", ...PAGE_ORDER.map((s) => `${s}.html`)];
await writeFile(path.join(publicDir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => `  <url><loc>${BASE}${u}</loc></url>`).join("\n")
  }\n</urlset>\n`);
console.log("wrote robots.txt, sitemap.xml");
