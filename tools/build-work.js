// Builds work/*.html case-study pages from the P object in index.html + tools/work-extra.json
// Run: node tools/build-work.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = src.match(/const P = (\{[\s\S]*?\n\});/);
const P = eval('(' + m[1] + ')');
const extra = JSON.parse(fs.readFileSync(path.join(__dirname, 'work-extra.json'), 'utf8'));
const SITE = 'https://chainika.in';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const keys = Object.keys(P).filter(k => !P[k].isBlog && !/^b\d/.test(k));

const css = `
:root{--ink:#131316;--mute:#6b6b73;--line:#e6e6ea;--soft:#f6f6f8;--blue:#4a9ff0;--gold:#fbf3d6;--goldink:#9a7a14}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:400 17px/1.7 'Instrument Sans',system-ui,sans-serif}
a{color:var(--ink)}h1,h2,.big{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-.02em}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}
nav{border-bottom:1px solid var(--line);padding:16px 0;font-size:14px}nav .wrap{display:flex;justify-content:space-between;gap:12px}
nav a{text-decoration:none;font-weight:600}
.tag{font-size:13px;color:var(--mute);margin-top:48px}
h1{font-size:clamp(34px,6vw,54px);line-height:1.05;margin:8px 0 24px;font-weight:800}
.stat{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;padding:18px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.stat .big{font-size:44px;font-weight:800;line-height:1}.stat span{color:var(--mute);font-size:14px}
.cover{margin:28px 0 0;border-radius:12px;padding:36px;min-height:220px;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(135deg,#131316,#2b3a4d);color:#fff}.cover small{letter-spacing:.14em;text-transform:uppercase;opacity:.7}.cover .big{font-size:64px;font-weight:800;line-height:1.05}.cover span{opacity:.8}
.hero{width:100%;border-radius:12px;margin:28px 0 0;display:block}
section{margin-top:44px}h2{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:0 0 10px;font-weight:600;font-family:'Instrument Sans',sans-serif}
section p{margin:0 0 14px;text-wrap:pretty}section ul{padding-left:20px;margin:0 0 14px}section li{margin-bottom:6px}
.result{background:var(--gold);border-radius:12px;padding:20px 22px}.result h2{color:var(--goldink)}
.pager{display:flex;justify-content:space-between;gap:16px;margin:56px 0 0;padding-top:20px;border-top:1px solid var(--line);font-size:14px}
.cta{margin:48px 0 64px;display:flex;gap:10px;flex-wrap:wrap}
.btn{background:var(--ink);color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:999px}
.btn.alt{background:#fff;color:var(--ink);border:1px solid var(--line);padding:11px 20px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;margin:16px 0 0}
.card{border:1px solid var(--line);border-radius:12px;padding:16px;text-decoration:none;display:flex;flex-direction:column;gap:4px}
.card:hover{box-shadow:0 10px 24px rgba(0,0,0,.08)}.card small{color:var(--mute)}.card b{font-size:15px}.card .big{font-size:22px;font-weight:800;margin-top:8px}
`;
const head = (title, desc, url, ld) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="article"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld)}</script><style>${css}</style></head><body>
<nav><div class="wrap"><a href="/">← Chainika Dhaila</a><a href="/work/">All work</a></div></nav><div class="wrap">`;
const foot = `</div></body></html>
`;
const person = { '@type': 'Person', name: 'Chainika Dhaila', url: SITE, jobTitle: 'Head of Marketing', sameAs: ['https://www.linkedin.com/in/chainika-dhaila/'] };
const cta = `<div class="cta"><a class="btn" href="https://www.linkedin.com/in/chainika-dhaila/" target="_blank" rel="noopener">Connect on LinkedIn →</a><a class="btn alt" href="mailto:chainikadhaila4@gmail.com">Email me</a></div>`;

keys.forEach((k, i) => {
  const p = P[k], x = extra[k] || {};
  const url = `${SITE}/work/${k}.html`;
  const prev = P[keys[(i + keys.length - 1) % keys.length]], next = P[keys[(i + 1) % keys.length]];
  const pk = keys[(i + keys.length - 1) % keys.length], nk = keys[(i + 1) % keys.length];
  const imgOk = p.img && fs.existsSync(path.join(root, 'images', p.img));
  const block = (label, v) => !v ? '' : `<section><h2>${label}</h2>${Array.isArray(v) ? '<ul>' + v.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>' : String(v).split('\n\n').map(t => `<p>${esc(t)}</p>`).join('')}</section>`;
  const html = head(`${p.title} — ${p.org} | Chainika Dhaila`, `${p.problem} ${p.result}`, url,
    { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.result, author: person, url, about: p.org })
    + `<div class="tag">${esc(p.org)} · ${esc(p.tag)}</div><h1>${esc(p.title)}</h1>
<div class="stat"><div class="big">${esc(p.metric)}</div><span>${esc(p.metricLabel)}</span></div>
${imgOk ? `<img class="hero" src="/images/${p.img}" alt="${esc(p.title)}">` : `<div class="cover" role="img" aria-label="${esc(p.title)}"><small>${esc(p.org)}</small><div class="big">${esc(p.metric)}</div><span>${esc(p.metricLabel)}</span></div>`}
${block('Context', x.context)}${block('The problem', p.problem + (x.problemMore ? '\n\n' + x.problemMore : ''))}
${block('My role', x.role)}${block('The approach', p.approach + (x.approachMore ? '\n\n' + x.approachMore : ''))}
${block('What we shipped', x.shipped)}${block('Channels and distribution', x.channels)}${block('Timeline', x.timeline)}
<section class="result"><h2>The result</h2><p>${esc(p.result)}</p>${x.numbers ? '<ul>' + x.numbers.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>' : ''}</section>
${block('What I learned', x.learned)}${block('What I would do differently', x.different)}
<div class="pager"><a href="${pk}.html">← ${esc(prev.title)}</a><a href="${nk}.html">${esc(next.title)} →</a></div>${cta}` + foot;
  fs.writeFileSync(path.join(root, 'work', `${k}.html`), html);
});

const groups = {};
keys.forEach(k => (groups[P[k].org] = groups[P[k].org] || []).push(k));
let idx = head('Work — Chainika Dhaila', 'Case studies from Reelo and Kylas: campaigns, GTM launches, SEO, partnerships and content, with the problem, approach and result for each.', `${SITE}/work/`,
  { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Work by Chainika Dhaila', url: `${SITE}/work/`, author: person })
  + `<div class="tag">Case studies</div><h1>Everything I've built, and what it did.</h1>`;
Object.keys(groups).forEach(o => {
  idx += `<section><h2>${esc(o)}</h2><div class="grid">` + groups[o].map(k => `<a class="card" href="${k}.html"><small>${esc(P[k].tag)}</small><b>${esc(P[k].title)}</b><div class="big">${esc(P[k].metric)}</div><small>${esc(P[k].metricLabel)}</small></a>`).join('') + '</div></section>';
});
fs.writeFileSync(path.join(root, 'work', 'index.html'), idx + cta + foot);
console.log('built', keys.length, 'pages + index');
