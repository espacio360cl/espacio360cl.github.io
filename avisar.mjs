// Avisa a los buscadores (Bing, Yandex y otros que usan IndexNow) qué páginas son nuevas.
// Google no recibe estos avisos: lee sitemap.xml por su cuenta.
import { readFile } from "node:fs/promises";
const d = (process.argv[2] || "_sitio").replace(/\/$/, "") + "/", mapa = await readFile(d + "sitemap.xml", "utf8");
const clave = (await readFile("paginas.mjs", "utf8")).match(/CLAVE = "([0-9a-f]+)"/)[1], base = mapa.match(/<loc>(.*?)<\/loc>/)[1];
const urls = [...mapa.matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g)].filter(m => m[2] && Date.now() - Date.parse(m[2]) < 4 * 864e5).map(m => m[1]);
if (urls.length) {
  const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: new URL(base).host, key: clave, keyLocation: base + clave + ".txt", urlList: urls }), signal: AbortSignal.timeout(20000) });
  console.log("Aviso a buscadores:", r.status, "·", urls.length, "páginas");
}
