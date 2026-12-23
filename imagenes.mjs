// =====================================================================
//  BANCO DE IMÁGENES — lo ejecuta GitHub solo.
//  Lee img/pedidos.json (fotos elegidas en Wikimedia Commons), baja las que
//  falten a img/ y anota en img/banco.json el autor y la licencia.
//  Solo acepta fotos de uso libre: dominio público, CC0, CC BY y CC BY-SA.
// =====================================================================
import { readFile, writeFile, access } from "node:fs/promises";

const AG = { "User-Agent": "Espacio360Bot/1.0 (https://espacio360cl.github.io)" };
const json = async (f, d) => { try { return JSON.parse(await readFile(f, "utf8")); } catch { return d; } };
const hay = f => access(f).then(() => true, () => false);
const pausa = ms => new Promise(r => setTimeout(r, ms));
const plano = h => String(h || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;|&#160;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const LIBRE = /^(cc0|cc by(-sa)?( |$)|cc-by|public domain|pd\b)/i;

async function pedir(u) {
  for (let i = 0; ; i++) {
    const r = await fetch(u, { headers: AG, signal: AbortSignal.timeout(40000) });
    if (r.ok) return r;
    if (i >= 4 || ![429, 500, 502, 503].includes(r.status)) throw new Error("respuesta " + r.status);
    await pausa(1000 * Math.max(+r.headers.get("retry-after") || 0, 4 * (i + 1)));
  }
}

const P = await json("img/pedidos.json", {}), B = await json("img/banco.json", {});
let nuevas = 0;
for (const [id, p] of Object.entries(P)) {
  if (!/^[a-z0-9-]+$/.test(id) || !p.archivo) { console.log("✗", id, "pedido mal escrito"); continue; }
  const src = `img/${id}.jpg`;
  if (B[id] && B[id].archivo === p.archivo && await hay(src)) { B[id].alt = p.alt; B[id].temas = p.temas; continue; }
  try {
    const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", titles: "File:" + p.archivo.replace(/^(File|Archivo):/i, ""), redirects: "1", iiprop: "url|extmetadata|mime", iiurlwidth: "960", iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist" });
    const i = Object.values((await (await pedir("https://commons.wikimedia.org/w/api.php?" + q)).json()).query.pages)[0].imageinfo?.[0];
    if (!i) throw new Error("no existe en Wikimedia Commons");
    const m = i.extmetadata || {}, lic = plano(m.LicenseShortName?.value);
    if (!LIBRE.test(lic) || /\b(nc|nd)\b/i.test(lic)) throw new Error("licencia no permitida: " + lic);
    if (i.mime !== "image/jpeg") throw new Error("no es una foto JPG");
    await writeFile(src, Buffer.from(await (await pedir(i.thumburl || i.url)).arrayBuffer()));
    B[id] = { src, archivo: p.archivo, alt: p.alt, temas: p.temas, autor: plano(m.Artist?.value).slice(0, 120) || "Autor no indicado", licencia: /^(public domain|pd)/i.test(lic) ? "Dominio público" : lic, licUrl: m.LicenseUrl?.value || "", fuente: i.descriptionurl };
    nuevas++; console.log("✓", id, "·", B[id].autor, "·", B[id].licencia);
  } catch (e) { console.log("✗", id, String(e.message || e).slice(0, 160)); }
  await pausa(700);
}
for (const id in B) if (!P[id]) delete B[id];
await writeFile("img/banco.json", JSON.stringify(B, null, 1) + "\n");
console.log("Imágenes nuevas:", nuevas, "| en el banco:", Object.keys(B).length, "de", Object.keys(P).length);
