// =====================================================================
//  DATOS DEL MUNDO — lo ejecuta GitHub y se renueva una vez al mes.
//  1. Banco Mundial: población, economía, productividad, ciencia (217 economías).
//  2. Wikidata: población, superficie y capital de cada región del mundo.
//  Deja los resultados en mundo/datos.json y mundo/reg/XX.json.
//  Para forzar una actualización: node datos-mundo.mjs --ya
// =====================================================================
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
await import("./datos-sectores.mjs").catch(e => console.log("✗ rubros", e.message)); // rankings por rubro
const json = async (f, d) => { try { return JSON.parse(await readFile(f, "utf8")); } catch { return d; } };
const previo = await json("mundo/datos.json", null);
const dias = previo ? (Date.now() - Date.parse(previo.actualizado)) / 864e5 : 999;
if (dias < 28 && !process.argv.includes("--ya")) { console.log(`Datos del mundo al día (${dias.toFixed(0)} días).`); process.exit(0); }

const UA = "Espacio360/1.0 (https://espacio360cl.github.io; sitio educativo)";
const pausa = ms => new Promise(r => setTimeout(r, ms));
async function pedir(url, op = {}, n = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { ...op, signal: AbortSignal.timeout(60000), headers: { "User-Agent": UA, Accept: "application/json", ...(op.headers || {}) } });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } catch (e) { if (i >= n) throw e; await pausa(4000 * i); }
  }
}

// ---------- 1. Banco Mundial. serie:true guarda la evolución; si no, solo el último dato.
const IND = {
  pob: ["SP.POP.TOTL", 0], cpob: ["SP.POP.GROW", 2], dens: ["EN.POP.DNST", 1], urb: ["SP.URB.TOTL.IN.ZS", 1], vida: ["SP.DYN.LE00.IN", 1], may: ["SP.POP.65UP.TO.ZS", 1], jov: ["SP.POP.0014.TO.ZS", 1],
  pib: ["NY.GDP.MKTP.CD", 0], crec: ["NY.GDP.MKTP.KD.ZG", 1, true], pibpc: ["NY.GDP.PCAP.PP.CD", 0], prod: ["SL.GDP.PCAP.EM.KD", 0, true], des: ["SL.UEM.TOTL.ZS", 1], inf: ["FP.CPI.TOTL.ZG", 1],
  agr: ["NV.AGR.TOTL.ZS", 1, true], ind: ["NV.IND.TOTL.ZS", 1, true], man: ["NV.IND.MANF.ZS", 1, true], ser: ["NV.SRV.TOTL.ZS", 1, true], minr: ["NY.GDP.MINR.RT.ZS", 1, true], petr: ["NY.GDP.PETR.RT.ZS", 1], bosq: ["NY.GDP.FRST.RT.ZS", 1],
  expo: ["NE.EXP.GNFS.CD", 0], expz: ["NE.EXP.GNFS.ZS", 1], impo: ["NE.IMP.GNFS.CD", 0], ied: ["BX.KLT.DINV.WD.GD.ZS", 1, true],
  id: ["GB.XPD.RSDV.GD.ZS", 2, true], pat: ["IP.PAT.RESD", 0], art: ["IP.JRN.ARTC.SC", 0], hitec: ["TX.VAL.TECH.MF.ZS", 1], net: ["IT.NET.USER.ZS", 1],
};
const hoy = new Date().getFullYear(), P = {}, malos = [];
const red = (v, d) => d ? +v.toFixed(d) : Math.round(v);
for (const [k, [cod, dec, serie]] of Object.entries(IND)) {
  try {
    const r = await pedir(`https://api.worldbank.org/v2/country/all/indicator/${cod}?format=json&per_page=20000&date=${hoy - 16}:${hoy}`);
    let n = 0;
    for (const x of r[1] || []) {
      const a = x.country?.id; if (x.value == null || !/^[A-Z]{2}$/.test(a || "")) continue;
      const o = (P[a] ||= {}), y = +x.date, v = red(x.value, dec);
      if (serie) (o[k] ||= []).push([y, v]); else if (!o[k] || o[k][1] < y) o[k] = [v, y];
      n++;
    }
    for (const a in P) if (serie && P[a][k]) P[a][k].sort((p, q) => p[0] - q[0]);
    console.log("✓", k, cod, n);
  } catch (e) { malos.push(k); console.log("✗", k, cod, e.message); if (previo) for (const a in previo.paises) if (previo.paises[a][k]) (P[a] ||= {})[k] = previo.paises[a][k]; }
  await pausa(300);
}

// ---------- 2. Wikidata
const sparql = q => pedir("https://query.wikidata.org/sparql?format=json", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "query=" + encodeURIComponent(q) });
try {
  const r = await sparql(`SELECT ?a ?capLabel WHERE { ?p wdt:P297 ?a; wdt:P36 ?cap. FILTER NOT EXISTS { ?p wdt:P576 [] } SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". } }`);
  const c = {}; for (const b of r.results.bindings) { const l = c[b.a.value] ||= []; if (!l.includes(b.capLabel.value) && l.length < 3) l.push(b.capLabel.value); }
  for (const a in c) if (P[a]) P[a].cap = c[a].join(" / ");
  console.log("✓ capitales", Object.keys(c).length);
} catch (e) { console.log("✗ capitales", e.message); if (previo) for (const a in previo.paises) if (previo.paises[a].cap && P[a]) P[a].cap = previo.paises[a].cap; }

const reg = {}; for (const f of await readdir("mundo/geo")) reg[f.slice(0, 2)] = (await json("mundo/geo/" + f, { r: [] })).r.map(x => x.q).filter(q => /^Q\d+$/.test(q));
const todos = [...new Set(Object.values(reg).flat())], R = {};
for (let i = 0; i < todos.length; i += 220) {
  const v = todos.slice(i, i + 220).map(q => "wd:" + q).join(" ");
  try {
    const r = await sparql(`SELECT ?i ?pob ?f ?m2 ?capLabel ?h ?hf WHERE { VALUES ?i { ${v} }
      OPTIONAL { ?i p:P1082 ?s. ?s a wikibase:BestRank; ps:P1082 ?pob. OPTIONAL { ?s pq:P585 ?f } }
      OPTIONAL { ?i p:P2046/psn:P2046/wikibase:quantityAmount ?m2 }
      OPTIONAL { ?i wdt:P36 ?cap }
      OPTIONAL { ?i p:P1081 ?hs. ?hs a wikibase:BestRank; ps:P1081 ?h. OPTIONAL { ?hs pq:P585 ?hf } }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". } }`);
    for (const b of r.results.bindings) {
      const q = b.i.value.split("/").pop(), o = (R[q] ||= {}), y = b.f ? +b.f.value.slice(0, 4) : 0;
      if (b.pob && (!o.p || y > (o.f || 0))) { o.p = Math.round(+b.pob.value); if (y) o.f = y; }
      if (b.m2 && !o.a) { const k = +b.m2.value / 1e6; if (k > 0) o.a = k < 100 ? +k.toFixed(1) : Math.round(k); }
      if (b.capLabel && !o.c && !/^Q\d+$/.test(b.capLabel.value)) o.c = b.capLabel.value;
      const hy = b.hf ? +b.hf.value.slice(0, 4) : 0; if (b.h && (!o.h || hy > (o.hf || 0))) { o.h = +(+b.h.value).toFixed(3); if (hy) o.hf = hy; }
    }
  } catch (e) { console.log("✗ regiones", i, e.message); }
  await pausa(1500);
}
console.log("Regiones con población:", Object.values(R).filter(x => x.p).length, "de", todos.length);
if (Object.keys(R).length > todos.length * .5) {
  await mkdir("mundo/reg", { recursive: true });
  for (const a in reg) { const o = {}; for (const q of reg[a]) if (R[q]) o[q] = R[q]; await writeFile(`mundo/reg/${a}.json`, JSON.stringify(o) + "\n"); }
}
for (const a in P) if (!(a in reg) || /^X[^K]$/.test(a)) delete P[a]; // fuera los grupos de países del Banco Mundial
if (Object.keys(P).length > 150) await writeFile("mundo/datos.json", JSON.stringify({ actualizado: new Date().toISOString(), paises: P }) + "\n");
console.log("Economías:", Object.keys(P).length, "| indicadores con problemas:", malos.join(", ") || "ninguno");
