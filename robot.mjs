// =====================================================================
//  ROBOT DE ACTUALIZACIÓN — lo ejecuta GitHub solo, varias veces al día.
//  1. Lee los canales de titulares (RSS) que publican los medios y guarda
//     título, medio, fecha, tema y enlace en noticias-auto.json.
//     No copia el texto de las notas: cada tarjeta lleva al medio original.
//  2. Lee los indicadores económicos de mindicador.cl.
//  Si un medio no responde, se conservan sus últimos titulares.
// =====================================================================
import { readFile, writeFile, mkdir } from "node:fs/promises";

const EP = "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/";
const FUENTES = [
  { medio: "BBC News Mundo", url: "https://feeds.bbci.co.uk/mundo/rss.xml" },
  { medio: "DW Español", url: "https://rss.dw.com/xml/rss-sp-all" },
  { medio: "France 24", url: "https://www.france24.com/es/rss" },
  { medio: "RT en Español", url: "https://actualidad-rt.com/feeds/all.rss" },
  { medio: "El País", url: EP + "section/internacional/portada", tema: "Internacional" },
  { medio: "El País", url: EP + "section/economia/portada", tema: "Economía" },
  { medio: "El País", url: EP + "section/ciencia/portada", tema: "Ciencia" },
  { medio: "El País", url: EP + "section/tecnologia/portada", tema: "Tecnología" },
  { medio: "El País", url: EP + "section/chile/portada" },
  // Medios de la Región del Maule: sus titulares llevan el tema «Maule»
  { medio: "Diario Talca", url: "https://diariotalca.cl/feed/", tema: "Maule", fijo: true },
  { medio: "VLN Radio", url: "https://www.vlnradio.cl/noticias/nacional/region-del-maule/feed/", tema: "Maule", fijo: true },
  { medio: "Sonar FM", url: "https://www.youtube.com/feeds/videos.xml?channel_id=UC2WhQ76luTakpRSDWFTJ0YA", video: true },
];

const DIAS_MAX = 4;      // antigüedad máxima de un titular
const POR_MEDIO = 14;    // titulares por medio, para que ninguno domine
const TOTAL = 80;

// Palabras que indican el tema. Gana el tema con más coincidencias.
const TEMAS = {
  "Geopolítica y conflictos": /\b(guerras?|ataques?|misil(es)?|bombarde\w+|ej[eé]rcitos?|militar(es)?|tropas?|otan|nuclear(es)?|ucrania\w*|rusi?a|rusos?|gaza|israel\w*|ir[aá]n\w*|taiw[aá]n|hezbol[aá]|ham[aá]s|sanciones|tregua|alto el fuego|drones?|defensa|kremlin|putin|zelenski|netanyahu|siria|yemen|corea|conflictos?|invasi[oó]n)\b/gi,
  "Internacional": /\b(eeuu|ee\.? ?uu\.?|estados unidos|trump|china|xi jinping|europa|uni[oó]n europea|ue|onu|venezuela|argentina|milei|brasil|lula|m[eé]xico|sheinbaum|colombia|per[uú]|bolivia|ecuador|cuba|francia|alemania|reino unido|espa[nñ]a|jap[oó]n|india|[aá]frica|asia|am[eé]rica latina|cumbre|diplom[aá]\w+|embajad\w+|canciller|migra\w+|frontera)\b/gi,
  "Política": /\b(elecci[oó]n(es)?|electoral(es)?|president[ea]s?|congreso|senado|parlamento|gobiernos?|oposici[oó]n|partidos?|ministr[oa]s?|votaci[oó]n|refer[eé]ndum|constituci[oó]n|izquierda|derecha|ultraderecha|democracia|protestas?|corrupci[oó]n)\b/gi,
  "Economía": /\b(econom[ií]a\w*|econ[oó]mic\w+|inflaci[oó]n|pib|arancel\w*|comercio|mercados?|bolsas?|d[oó]lar|euros?|petr[oó]leo|cobre|litio|banco central|tasas?|inversi[oó]n(es)?|empresas?|exportaci\w+|importaci\w+|empleo|desempleo|salarios?|deuda|fmi|recesi[oó]n|precios?)\b/gi,
  "Ciencia": /\b(cient[ií]fic\w+|ciencia|estudio revela|investigador\w*|investigaci[oó]n cient\w+|f[oó]sil(es)?|arque[oó]log\w+|arqueol[oó]gic\w+|nasa|espacio|planeta|luna|marte|astr[oó]\w+|telescopio|adn|gen[eé]tic\w+|especies?|dinosaurios?|f[ií]sica|qu[ií]mica|cerebro|descubr\w+|vacunas?)\b/gi,
  "Tecnología": /\b(inteligencia artificial|ia|chatgpt|openai|anthropic|claude|gemini|deepseek|nvidia|chips?|semiconductor\w*|tecnol[oó]g\w+|robots?|algoritmos?|ciber\w+|google|apple|microsoft|meta|redes sociales|cu[aá]ntic\w+|internet|software|sat[eé]lites?)\b/gi,
  "Medio ambiente": /\b(clima\w*|clim[aá]tic\w+|calentamiento|medio ?ambiente|ambiental\w*|sequ[ií]a|incendios?|biodiversidad|deforestaci[oó]n|emisiones|renovables?|glaciar(es)?|contaminaci[oó]n|cop3\d)\b/gi,
  "Chile": /\b(chile\w*|la moneda|santiago de chile|boric|kast|jara|codelco|maule|talca|biob[ií]o|valpara[ií]so|concepci[oó]n)\b/gi,
};
// Límites de palabra que reconocen tildes y eñes (\b de JavaScript no lo hace)
const letra = re => new RegExp(re.source.replace(/^\\b/, "(?<![\\p{L}\\d])").replace(/\\b$/, "(?![\\p{L}\\d])").replaceAll("\\w", "[\\p{L}\\d]"), re.flags + "u");
for (const t in TEMAS) TEMAS[t] = letra(TEMAS[t]);
const PESO = { "Chile": 3, "Tecnología": 1.6, "Ciencia": 1.6, "Medio ambiente": 1.6, "Geopolítica y conflictos": 1.3, "Economía": 1.2, "Política": 1, "Internacional": 0.9 };
// Lo que no corresponde a la línea del sitio
const FUERA = /\b(hor[oó]scopo|receta|f[uú]tbol|champions|laliga|mundial de f\w+|gol(es)?|tenis|nba|f[oó]rmula 1|celebridad\w*|famos[oa]s?|moda|belleza|sorteo|loter[ií]a|reality|miss universo|quiniela|crucigrama)\b/i;
const FUERA_L = letra(FUERA);
const RUTA_FUERA = /^https:\/\/english\.|\/(deportes?|sports?|gente|estilo|smoda|gastronomia|television|loterias?|horoscopo|videojuegos)\//i;

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", ndash: "–", mdash: "—", hellip: "…", iexcl: "¡", iquest: "¿", ntilde: "ñ", Ntilde: "Ñ", aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", uuml: "ü" };
const entidades = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] !== "#") return ENT[e] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
});
const limpiar = s => {
  let t = String(s ?? "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  t = entidades(entidades(t)).replace(/<[^>]*>/g, " ");
  return t.replace(/\s+/g, " ").trim();
};
const campo = (x, n) => (x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i")) || [])[1] || "";

function enlace(x) {
  let u = limpiar(campo(x, "link"));
  if (!u) u = entidades((x.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/i) || x.match(/<link[^>]*href=["']([^"']+)/i) || [])[1] || "");
  if (!u) u = limpiar(campo(x, "guid"));
  try {
    const url = new URL(u.replace(/^http:/, "https:"));
    if (url.protocol !== "https:") return "";
    for (const k of [...url.searchParams.keys()]) if (/^(utm_|at_|maca$|ns_|xtor|ref$)/i.test(k)) url.searchParams.delete(k);
    url.hash = "";
    return url.href;
  } catch { return ""; }
}

export function leerFeed(xml, f) {
  const bloques = xml.match(/<(item|entry)(\s[^>]*)?>[\s\S]*?<\/\1>/gi) || [];
  return bloques.map(x => {
    const titulo = limpiar(campo(x, "title"));
    const url = enlace(x);
    const d = new Date(limpiar(campo(x, "pubDate") || campo(x, "dc:date") || campo(x, "published") || campo(x, "updated")));
    if (!titulo || !url || isNaN(d)) return null;
    const pistas = titulo + " " + limpiar(campo(x, "description")).slice(0, 400);
    return { titulo, url, medio: f.medio, fecha: d.toISOString(), tema: clasificar(titulo, pistas, f), ...(f.video ? { video: true } : {}) };
  }).filter(Boolean);
}

export function clasificar(titulo, pistas, f = {}) {
  if (f.fijo) return f.tema;
  let mejor = "", max = 0;
  for (const [t, re] of Object.entries(TEMAS)) {
    const p = ((titulo.match(re) || []).length * 2 + (pistas.match(re) || []).length) * PESO[t] + (f.tema === t ? 4 : 0);
    if (p > max) { max = p; mejor = t; }
  }
  return mejor || f.tema || "";
}

const clave = t => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "").slice(0, 70);

export function ordenar(lista, ahora = Date.now()) {
  const vistos = new Set(), cuenta = {}, urls = new Set();
  return lista
    .filter(n => n.tema && !FUERA_L.test(n.titulo) && !(n.tema === "Maule" && /el tiempo|tiempo hoy|pron[oó]stico|as[ií] estar[aá]/i.test(n.titulo)) && !/\bVIDEO\b/.test(n.titulo) && !RUTA_FUERA.test(n.url))
    .filter(n => { const e = ahora - Date.parse(n.fecha); return e < DIAS_MAX * 864e5 && e > -36e5; })
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .filter(n => { const k = clave(n.titulo); if (vistos.has(k) || urls.has(n.url)) return false; vistos.add(k); urls.add(n.url); return true; })
    .filter(n => (cuenta[n.medio] = (cuenta[n.medio] || 0) + 1) <= POR_MEDIO)
    .slice(0, TOTAL);
}

async function pedir(url) {
  const r = await fetch(url, {
    redirect: "follow", signal: AbortSignal.timeout(25000),
    headers: { "User-Agent": "Espacio360-lector-RSS/1.0 (sitio personal; solo titulares y enlaces)", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, application/json;q=0.9, */*;q=0.5" },
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.text();
}
const json = async (ruta, def) => { try { return JSON.parse(await readFile(ruta, "utf8")); } catch { return def; } };

async function noticias() {
  const previas = (await json("noticias-auto.json", {})).noticias || [];
  const estado = [], nuevas = [], caidos = new Set();
  await Promise.all(FUENTES.map(async f => {
    try {
      const l = leerFeed(await pedir(f.url), f);
      if (!l.length) throw new Error("sin titulares");
      nuevas.push(...l);
      estado.push({ medio: f.medio, url: f.url, ok: true, titulares: l.length });
    } catch (e) {
      caidos.add(f.medio);
      estado.push({ medio: f.medio, url: f.url, ok: false, error: String(e.message || e).slice(0, 120) });
    }
  }));
  const lista = ordenar([...nuevas, ...previas.filter(n => caidos.has(n.medio))]);
  for (const s of estado) console.log(s.ok ? "✓" : "✗", s.medio, s.ok ? `${s.titulares} titulares` : s.error, s.url);
  console.log("Publicados:", lista.length);
  if (lista.length) await writeFile("noticias-auto.json", JSON.stringify({ actualizado: new Date().toISOString(), noticias: lista }, null, 1) + "\n");
  await writeFile("datos/estado.json", JSON.stringify({ revisado: new Date().toISOString(), fuentes: estado }, null, 1) + "\n");
}

const IND = [
  ["dolar", "Monedas y reajustes", "Dólar observado", "pesos", 2, "dia", "Banco Central"],
  ["euro", "Monedas y reajustes", "Euro", "pesos", 2, "dia", "Banco Central"],
  ["CNY", "Monedas y reajustes", "Yuan", "pesos", 2, "dia", "Banco Central"],
  ["JPY", "Monedas y reajustes", "Yen", "pesos", 2, "dia", "Banco Central"],
  ["uf", "Monedas y reajustes", "UF", "pesos", 2, "dia", "Banco Central"],
  ["utm", "Monedas y reajustes", "UTM", "pesos", 0, "mes", "SII"],
  ["libra_cobre", "Economía", "Cobre", "dólares por libra", 2, "dia", "Cochilco"],
  ["ipc", "Economía", "IPC", "% de variación en el mes", 1, "mes", "INE"],
  ["imacec", "Economía", "Imacec", "% de variación en 12 meses", 1, "mes", "Banco Central"],
  ["tasa_desempleo", "Economía", "Desocupación nacional", "% de la fuerza de trabajo", 1, "mes", "INE"],
];
// Yuan y yen no están en mindicador.cl: se leen los valores del Banco Central de Chile a través de Frankfurter (gratis, sin clave).
async function moneda(cod) {
  const desde = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10);
  const l = JSON.parse(await pedir(`https://api.frankfurter.dev/v2/rates?base=${cod}&quotes=CLP&providers=bcch&from=${desde}`));
  return { serie: l.map(x => ({ fecha: x.date + "T15:00:00.000Z", valor: x.rate })) };
}
async function indicadores() {
  const out = [], previo = (await json("datos/indicadores.json", {})).indicadores || [];
  const series = await Promise.all(IND.map(([cod]) => (/^[A-Z]{3}$/.test(cod) ? moneda(cod) : pedir("https://mindicador.cl/api/" + cod).then(JSON.parse)).catch(e => e)));
  for (const [n, [cod, grupo, nombre, unidad, dec, per, fuente]] of IND.entries()) {
    try {
      if (series[n] instanceof Error) throw series[n];
      const s = (series[n].serie || []).filter(x => Number.isFinite(x.valor));
      if (!s.length) throw new Error("sin datos");
      s.sort((a, b) => a.fecha.localeCompare(b.fecha));
      const u = s.at(-1), d = new Date(u.fecha);
      out.push({
        grupo, nombre, unidad, fuente, ultimo_valor: u.valor,
        valor_texto: u.valor.toLocaleString("es-CL", { minimumFractionDigits: dec, maximumFractionDigits: dec }),
        ultimo_periodo: d.toLocaleDateString("es-CL", { timeZone: "America/Santiago", ...(per === "dia" ? { day: "numeric" } : {}), month: "long", year: "numeric" }),
        forma: s.slice(-24).map(x => x.valor),
      });
      console.log("✓", nombre, out.at(-1).valor_texto);
    } catch (e) {
      const v = previo.find(x => x.nombre === nombre);
      if (v) out.push(v);
      console.log("✗", nombre, String(e.message || e).slice(0, 120));
    }
  }
  if (out.length) await writeFile("datos/indicadores.json", JSON.stringify({ actualizado: new Date().toISOString(), indicadores: out }, null, 1) + "\n");
}

if (process.argv[1] && import.meta.url.endsWith("/" + process.argv[1].split("/").pop())) {
  await mkdir("datos", { recursive: true });
  await noticias();
  await indicadores();
}
