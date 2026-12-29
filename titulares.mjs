// =====================================================================
//  APROBAR TITULARES DESDE GITHUB — sin usar Claude.
//  node titulares.mjs proponer  → elige titulares de noticias-auto.json y
//                                 escribe el texto del aviso (issue) con casillas.
//  node titulares.mjs publicar  → agrega a noticias.json los que Jose marcó,
//                                 solo si también marcó «PUBLICAR LOS MARCADOS».
//  Lo ejecuta .github/workflows/titulares.yml.
// =====================================================================
import { readFile, writeFile, appendFile } from "node:fs/promises";

const CUANTOS = 10, POR_MEDIO = 3, POR_TEMA = 3;
const leer = async f => JSON.parse(await readFile(f, "utf8"));
const salida = async (k, v) => { console.log(k, "=", v); if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const plano = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const palabras = t => new Set(plano(t).match(/[a-z0-9]{4,}/g) || []);
const INDICADOR = /\b(dolar|euro|yuan|yen|uf|inflacion|ipc|cobre|imacec|desempleo|desocupacion|banco central)\b/;
const FOTO_TEMA = { "Geopolítica y conflictos": ["defensa-aerea", "otan"], "Internacional": ["naciones-unidas", "union-europea"], "Política": ["elecciones", "libros"], "Economía": ["bolsa", "contenedores"], "Ciencia": ["laboratorio", "telescopio"], "Tecnología": ["codigo", "centro-datos"], "Medio ambiente": ["sequia", "emisiones"], "Chile": ["santiago", "la-moneda"], "Maule": ["talca", "rio-maule"] };

function foto(n, banco, usadas) {
  const t = " " + plano(n.titulo).replace(/[^a-z0-9]+/g, " ") + " ";
  let mejor = "", max = 0;
  for (const [id, f] of Object.entries(banco)) {
    let p = 0;
    for (const w of new Set(plano(f.temas).split(/\s*,\s*/))) if (w.length > 2 && t.includes(" " + w + " ")) p += w === "estados unidos" ? .5 : w.length > 5 ? 2 : 1.5;
    if (usadas.has(id)) p -= 1;
    if (p > max && p >= 1) { max = p; mejor = id; }
  }
  const alt = (FOTO_TEMA[n.tema] || ["naciones-unidas"]).filter(x => banco[x]);
  return mejor || alt.find(x => !usadas.has(x)) || alt[0];
}

async function proponer() {
  const auto = (await leer("noticias-auto.json")).noticias, sitio = await leer("noticias.json"), banco = await leer("img/banco.json");
  const ya = new Set(sitio.map(n => n.url)), usadas = new Set(sitio.slice(0, 8).map(n => n.imagen)), medio = {}, tema = {}, elegidos = [];
  const cand = auto.filter(n => !ya.has(n.url) && !/\/branded\/|\/opinion\//.test(n.url) && !/ por [A-ZÁÉÍÓÚ]\S+ [A-ZÁÉÍÓÚ]\S+( \S+)?$/.test(n.titulo) && Date.now() - Date.parse(n.fecha) < 30 * 36e5);
  const poner = n => {
    if (elegidos.length >= CUANTOS || (medio[n.medio] || 0) >= POR_MEDIO || (tema[n.tema] || 0) >= POR_TEMA) return;
    const w = palabras(n.titulo);
    if (elegidos.some(e => [...palabras(e.titulo)].filter(x => w.has(x)).length >= 2)) return;
    medio[n.medio] = (medio[n.medio] || 0) + 1; tema[n.tema] = (tema[n.tema] || 0) + 1;
    const imagen = foto(n, banco, usadas); usadas.add(imagen);
    elegidos.push({ titulo: n.titulo, url: n.url, medio: n.medio, fecha: n.fecha, tema: n.tema, imagen, ...(n.video ? { video: true } : {}) });
  };
  cand.filter(n => /Econom|Chile/.test(n.tema) && INDICADOR.test(plano(n.titulo))).slice(0, 2).forEach(poner);
  // Primero uno por tema, para que haya variedad; después se completa
  const vistos = new Set();
  cand.forEach(n => { if (!vistos.has(n.tema)) { vistos.add(n.tema); if (!elegidos.some(e => e.tema === n.tema)) poner(n); } });
  cand.forEach(n => { if (!elegidos.some(e => e.url === n.url)) poner(n); });
  if (!elegidos.length) return salida("hay", "no");
  const limpio = t => t.replace(/[\[\]<>*_`|\\]/g, " ").replace(/@/g, "@\u200b").replace(/\s+/g, " ").trim();
  const texto = ["**Marca los titulares que quieres publicar. Al final, marca «PUBLICAR LOS MARCADOS».**", "",
    ...elegidos.map((n, i) => `- [ ] ${i + 1}. [${limpio(n.titulo)}](${n.url.replace(/\)/g, "%29")}) · ${limpio(n.medio)} · ${n.tema} · foto: ${banco[n.imagen].alt}`),
    "", "---", "- [ ] **PUBLICAR LOS MARCADOS**", "", "En unos minutos aparecen en https://espacio360cl.github.io. Si no quieres ninguno, no hagas nada.", "",
    `<!--datos:${Buffer.from(JSON.stringify(elegidos)).toString("base64")}-->`].join("\n");
  await writeFile(process.env.CUERPO || "cuerpo.md", texto + "\n");
  await salida("hay", "si");
}

async function publicar() {
  const cuerpo = (await leer(process.env.GITHUB_EVENT_PATH)).issue.body || "";
  if (!/^- \[x\] \*\*PUBLICAR LOS MARCADOS\*\*/im.test(cuerpo)) return salida("publicados", 0);
  const datos = JSON.parse(Buffer.from((cuerpo.match(/<!--datos:([A-Za-z0-9+/=]+)-->/) || [])[1] || "W10=", "base64").toString());
  const marcados = [...cuerpo.matchAll(/^- \[x\] (\d+)\. /gim)].map(m => datos[m[1] - 1]).filter(n => n && /^https:\/\//.test(n.url));
  const sitio = await leer("noticias.json"), ya = new Set(sitio.map(n => n.url)), nuevos = marcados.filter(n => !ya.has(n.url));
  const lista = [...sitio, ...nuevos].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 40);
  if (nuevos.length) await writeFile("noticias.json", JSON.stringify(lista, null, 1) + "\n");
  await salida("marcados", marcados.length);
  await salida("publicados", nuevos.length);
}
await (process.argv[2] === "publicar" ? publicar() : proponer());
