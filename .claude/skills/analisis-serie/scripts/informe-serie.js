// Genera el PDF de una página del análisis de serie, siempre con el mismo diseño.
// Uso: node informe-serie.js datos.json salida.pdf
// datos.json (todos los textos en español; los campos *_html aceptan <b>):
// {
//   "nombre": "Sergio", "serie": "Serie 4x75 libre",
//   "sub": "A ritmo de 200 · piscina de 25 m · diciembre 2026",
//   "resumen_titulo": "En resumen: tu 2:36 ya te quedó chico",
//   "resumen_html": "Hiciste los cuatro 75 entre <b>2,5 y 3,5 s más rápido</b>…",
//   "resumen_tono": "ok" | "idea",            // verde si va bien, dorado si hay que mejorar
//   "kpis": [["58,5","tu ritmo de 200 cada 75 (por tu 2:36)"], ["55,5","tu promedio"], ["−3,0 s","bajo tu ritmo"], ["~2:28","a lo que equivale en un 200", true]],
//   "ritmo": "58,5",
//   "reps": [["1.º","@1:35 + 200 cómodo","56","−2,5"], …],
//   "promedio": ["55,5","−3,0"],
//   "bueno_html": "…", "dice_titulo": "Lo que esto dice", "dice_html": "…",
//   "plan_html": ["<b>Misma serie…</b> …", "…"], "guia": "Guía de paso para los 75: …",
//   "titulos": {"tabla","col_rep","col_salida","col_dif","lectura","plan","fila_total"}  (opcional: solo cambia los títulos, no el diseño)
//   "pie": "Ritmo de 200 calculado con tu mejor marca en piscina de 25 m (2:36). Vamos por el 2:32 🔥"
// }
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const [, , inp, out] = process.argv;
if (!inp || !out) { console.error("Uso: node informe-serie.js datos.json salida.pdf"); process.exit(1); }
const d = JSON.parse(fs.readFileSync(inp, "utf8"));
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rich = s => esc(s).replace(/&lt;(\/?)b&gt;/g, "<$1b>");           // solo se permite <b>
const dcls = v => /^[−-]/.test(String(v).trim()) ? "n g" : "n";          // más rápido que el ritmo = verde
const tono = d.resumen_tono === "idea" ? "idea" : "ok";
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(d.nombre)} · ${esc(d.serie)}</title><style>
@page{size:A4;margin:12mm 14mm}
:root{--ink:#14202B;--muted:#5B6B78;--accent:#1D8C97;--gold:#D9A520;--soft:#EEF4F6;--line:#D7E1E6;--green:#2E8B57}
*{box-sizing:border-box}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:var(--ink);font-size:11pt;line-height:1.38;margin:0}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid var(--accent);padding-bottom:8px;margin-bottom:14px}
h1{font-size:21pt;margin:0;letter-spacing:-.01em}
.sub{color:var(--muted);font-size:10.5pt;margin-top:2px}
.brand{font-weight:800;color:var(--accent);font-size:12pt;text-align:right}.brand small{display:block;font-weight:400;color:var(--muted);font-size:9pt}
h2{font-size:12pt;margin:13px 0 6px;color:var(--accent);text-transform:uppercase;letter-spacing:.06em}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.kpi{background:var(--soft);border-radius:10px;padding:10px 12px}.kpi.hl{background:#E6F4EA;outline:2px solid var(--green)}.kpi.hl.idea{background:#FFF6DF;outline-color:var(--gold)}
.kpi b{display:block;font-size:17pt;font-family:"Courier New",monospace;font-weight:700}
.kpi span{font-size:8.5pt;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
.box{border-radius:10px;padding:9px 13px;margin:6px 0}
.ok{background:#E6F4EA;border-left:5px solid var(--green)}.idea{background:#FFF6DF;border-left:5px solid var(--gold)}.plan{background:var(--soft);border-left:5px solid var(--accent)}
.box b.t{display:block;margin-bottom:3px}
table{width:100%;border-collapse:collapse;margin:6px 0;font-size:10.5pt}
th,td{padding:5px 9px;border-bottom:1px solid var(--line);text-align:left}
th{background:var(--soft);font-size:9pt;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
td.n{font-family:"Courier New",monospace;font-weight:700;text-align:right}td.g{color:var(--green)}
tr.tot td{font-weight:700;background:#F7FAFB}
ol{margin:6px 0;padding-left:20px}li{margin:3px 0}
table,.box,.kpis{break-inside:avoid}h2{break-after:avoid}
.foot{margin-top:18px;padding-top:8px;border-top:1px solid var(--line);font-size:9pt;color:var(--muted)}
</style></head><body>
<header><div><h1>${esc(d.nombre)} · ${esc(d.serie)}</h1><div class="sub">${esc(d.sub)}</div></div><div class="brand">SplitCoach<small>Análisis de entrenamiento</small></div></header>
<div class="box ${tono}" style="font-size:12.5pt;margin-top:0"><b class="t" style="font-size:14pt">${esc(d.resumen_titulo)}</b>${rich(d.resumen_html)}</div>
<h2>Tus números</h2>
<div class="kpis">${(d.kpis || []).map(k => `<div class="kpi${k[2] ? " hl" + (tono === "idea" ? " idea" : "") : ""}"><b>${esc(k[0])}</b><span>${esc(k[1])}</span></div>`).join("")}</div>
<h2>${esc(d.titulos?.tabla || "Repetición por repetición")}</h2>
<table><tr><th>${esc(d.titulos?.col_rep || "Rep.")}</th><th>${esc(d.titulos?.col_salida || "Salida")}</th><th style="text-align:right">Tiempo</th><th style="text-align:right">${esc(d.titulos?.col_dif || `vs. tu ritmo (${d.ritmo})`)}</th></tr>
${(d.reps || []).map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td class="n">${esc(r[2])}</td><td class="${dcls(r[3])}">${esc(r[3])}</td></tr>`).join("")}
${d.promedio ? `<tr class="tot"><td>${esc(d.titulos?.fila_total || "Promedio")}</td><td></td><td class="n">${esc(d.promedio[0])}</td><td class="${dcls(d.promedio[1])}">${esc(d.promedio[1])}</td></tr>` : ""}</table>
<h2>${esc(d.titulos?.lectura || "Lo que muestra la serie")}</h2>
<div class="box ok"><b class="t">✅ Lo bueno</b>${rich(d.bueno_html)}</div>
<div class="box idea"><b class="t">🎯 ${esc(d.dice_titulo || "Lo que falta")}</b>${rich(d.dice_html)}</div>
<h2>${esc(d.titulos?.plan || "Para la próxima")}</h2>
<div class="box plan"><ol>${(d.plan_html || []).map(x => `<li>${rich(x)}</li>`).join("")}</ol>${d.guia ? esc(d.guia) : ""}</div>
<div class="foot">Análisis hecho con SplitCoach a partir de los tiempos de la serie. ${esc(d.pie)}</div>
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(html, { waitUntil: "load" });
  await p.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
  const pages = await p.evaluate(() => Math.ceil(document.body.scrollHeight / (297 - 24) / 3.7795));
  await b.close();
  fs.writeFileSync(out.replace(/\.pdf$/i, ".html"), html);
  console.log(`PDF listo: ${out}${pages > 1 ? "  ⚠ puede pasar de 1 página: acorta textos" : ""}`);
})();
