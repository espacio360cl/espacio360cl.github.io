// =====================================================================
//  PÁGINAS PROPIAS — lo ejecuta GitHub al publicar. Uso: node paginas.mjs _sitio
//  Crea una página con dirección propia por cada artículo y cada análisis de
//  país, para que Google y las redes puedan encontrarlos y mostrarlos.
//  También crea: sitemap.xml, noticias-sitemap.xml, rss.xml, robots.txt,
//  la página «Acerca de» y ads.txt (si hay código de AdSense).
// =====================================================================
import { readFile, writeFile, mkdir } from "node:fs/promises";
import vm from "node:vm";

export const BASE = "https://espacio360cl.github.io/";
export const CLAVE = "3f6d0c1be84a4c0f9a7e52d6b8c1e360"; // identifica al sitio ante los buscadores (IndexNow); es pública
const OUT = (process.argv[2] || "_sitio").replace(/\/$/, "") + "/";
const lee = f => readFile(f, "utf8"), json = async (f, d) => { try { return JSON.parse(await lee(f)); } catch { return d; } };
const w = { window: {} }; w.window.window = w.window; const cx = vm.createContext(w);
for (const f of ["config.js", "contenido.js", "mapa-mundo.js"]) vm.runInContext(await lee(f), cx);
const S = w.window.SITIO, IMG = await json("img/banco.json", {}), T = await json("mundo/tendencias.json", {}), D = (await json("mundo/datos.json", { paises: {} })).paises, F = await json("mundo/fichas.json", {});
const portada = await lee("index.html"), logo = portada.match(/<a class="marca"[^>]*>(<svg.*?<\/svg>)/s)[1], luz = portada.match(/<div id="luz".*?<\/div>/s)[0]; // el logo y el selector de modo son los mismos de la portada
const CONTADOR = /^[a-z0-9-]+$/i.test(String(S.contador || "").trim());
const NOM = Object.fromEntries(w.window.MUNDO.paises.filter(p => p.a).map(p => [p.a, p.n]));

const e = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const url = u => /^https?:\/\//.test(String(u)) ? u : "#";
const slug = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fecha = f => new Date(f.slice(0, 10) + "T12:00:00Z").toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const num = (x, d = 0) => Number(x).toLocaleString("es-CL", { minimumFractionDigits: d, maximumFractionDigits: d });
const autorFoto = f => String(f.autor).split(/ [;.] /)[0].replace(/\s*\(.*$/, "").replace(/^Photo by /, "") || f.autor;
const POR_TEMA = { "Análisis internacional": "naciones-unidas", "Diplomacia y foros internacionales": "naciones-unidas", "Geopolítica y conflictos": "la-haya", "Análisis político": "elecciones", "Ciencia política": "libros", "Filosofía política": "asamblea-francesa", "Historia": "libros", "Arqueología": "roma", "Economía y comercio exterior": "contenedores", "Tecnología e IA": "centro-datos", "Chile": "santiago", "Maule": "rio-maule", "Medio ambiente": "emisiones", "Países": "naciones-unidas" };
const foto = p => IMG[p.imagen] || IMG[POR_TEMA[p.cat]] || null;

const ids = new Set();
const ART = [...await json("publicaciones.json", []), ...w.window.PUBLICACIONES].filter(p => p && /^[a-z0-9-]+$/i.test(p.id || "") && p.titulo && !ids.has(p.id) && ids.add(p.id))
  .map(p => ({ ...p, ruta: `articulos/${p.id}.html` })).sort((a, b) => b.fecha.localeCompare(a.fecha));
const PAI = Object.entries(T).filter(([a]) => NOM[a]).map(([a, t]) => ({ ...t, a, n: NOM[a], cat: "Países", titulo: t.titulo || `${NOM[a]}: economía, comercio y hacia dónde va`, ruta: `paises/${slug(NOM[a])}.html` })).sort((a, b) => b.fecha.localeCompare(a.fecha));
const TODO = [...ART, ...PAI].sort((a, b) => b.fecha.localeCompare(a.fecha));

const compartir = (t, u) => { const T = encodeURIComponent(t), U = encodeURIComponent(u); return `<div class="compartir"><span>Compartir:</span><a href="https://wa.me/?text=${T}%20${U}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${U}" target="_blank" rel="noopener">Facebook</a><a href="https://x.com/intent/post?text=${T}&url=${U}" target="_blank" rel="noopener">X</a><a href="https://www.linkedin.com/sharing/share-offsite/?url=${U}" target="_blank" rel="noopener">LinkedIn</a><button type="button" onclick="navigator.clipboard.writeText('${u}').then(()=>{this.textContent='Enlace copiado'})">Copiar enlace</button></div>`; };
const figura = (f, up) => f ? `<figure><img src="${up}${e(f.src)}" alt="${e(f.alt)}" width="960" height="540"><figcaption>Imagen de referencia: ${e(f.alt)}. Foto de <a href="${e(url(f.fuente))}" target="_blank" rel="noopener">${e(autorFoto(f))}</a>, ${/^https?:/.test(f.licUrl || "") ? `<a href="${e(f.licUrl)}" target="_blank" rel="noopener">${e(f.licencia)}</a>` : e(f.licencia)}, vía Wikimedia Commons.</figcaption></figure>` : "";
const fuentes = l => (l || []).length ? `<div class="fuentes"><b>Fuentes</b><ul>${l.map(x => `<li><a href="${e(url(x.url))}" target="_blank" rel="noopener">${e(x.t || x.url)}</a></li>`).join("")}</ul></div>` : "";
const mas = (p, up) => `<h2>Sigue leyendo</h2><ul class="mas">${[...TODO.filter(x => x !== p && x.cat === p.cat), ...TODO.filter(x => x !== p && x.cat !== p.cat)].slice(0, 3).map(x => { const f = foto(x); return `<li><a href="${up}${x.ruta}">${f ? `<img src="${up}${e(f.src)}" alt="" width="480" height="300" loading="lazy">` : ""}<small>${e(x.cat)}</small><b>${e(x.titulo)}</b></a></li>`; }).join("")}</ul>`;

function pagina({ ruta, titulo, resumen, img, cuerpo, ld, tipo = "article", fecha: f }) {
  const up = "../".repeat(ruta.split("/").length - 1), u = BASE + ruta, im = BASE + (img || "marca/compartir.png");
  return `<!DOCTYPE html>
<html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)} | Espacio 360</title><meta name="description" content="${e(resumen)}"><link rel="canonical" href="${u}"><meta name="robots" content="max-image-preview:large">
<meta property="og:site_name" content="Espacio 360"><meta property="og:type" content="${tipo}"><meta property="og:locale" content="es_CL"><meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(resumen)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${im}"><meta name="twitter:card" content="summary_large_image">${f ? `<meta property="article:published_time" content="${f}">` : ""}
<link rel="icon" href="${up}marca/icono.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}marca/icono-180.png"><link rel="alternate" type="application/rss+xml" title="Espacio 360" href="${BASE}rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Montserrat:wght@800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap" rel="stylesheet"><script src="${up}modo.js"></script><link rel="stylesheet" href="${up}pagina.css">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head><body>
<header><div><a class="marca" href="${up || "./"}">${logo}<span>Espacio 36<span class="cero">0</span></span></a><nav aria-label="Secciones"><a href="${up || "./"}#titulares">Titulares</a><a href="${up}articulos/">Artículos</a><a href="${up || "./"}#mapas">Mapas</a><a href="${up}acerca.html">Acerca de</a></nav>${luz}</div></header>
<main>${cuerpo(up, u)}</main>
<footer><div><b>Espacio 360</b><span>${e(S.lema)}</span><a href="${up}acerca.html">Acerca de</a><a href="${BASE}rss.xml">RSS</a></div></footer>
<script src="${up}config.js"></script><script src="${up}visitas.js"></script><script src="${up}publicidad.js"></script></body></html>
`;
}
const medio = { "@type": "NewsMediaOrganization", name: "Espacio 360", url: BASE, logo: { "@type": "ImageObject", url: BASE + "marca/icono-512.png" } };
const persona = { "@type": "Person", name: S.autor, url: BASE + "acerca.html" };
const IA = `Texto preparado con ayuda de inteligencia artificial (Claude) y aprobado por ${e(S.autor)} antes de publicarse.`;
await mkdir(OUT + "articulos", { recursive: true }); await mkdir(OUT + "paises", { recursive: true });

for (const p of ART) {
  const f = foto(p);
  await writeFile(OUT + p.ruta, pagina({ ruta: p.ruta, titulo: p.titulo, resumen: p.resumen, img: f && f.src, fecha: p.fecha,
    ld: { "@context": "https://schema.org", "@type": p.fuentes ? "NewsArticle" : "Article", headline: p.titulo, description: p.resumen, image: f ? [BASE + f.src] : undefined, datePublished: p.fecha, dateModified: p.fecha, articleSection: p.cat, inLanguage: "es-CL", isAccessibleForFree: true, author: persona, publisher: medio, mainEntityOfPage: BASE + p.ruta },
    cuerpo: (up, u) => `<p class="miga"><a href="${up}">Inicio</a> / <a href="${up}articulos/">Artículos</a></p><article><p class="cat">${e(p.cat)}</p><h1>${e(p.titulo)}</h1><p class="res">${e(p.resumen)}</p><p class="meta">Por ${e(S.autor)} · <time datetime="${e(p.fecha)}">${fecha(p.fecha)}</time></p>${figura(f, up)}<div class="cuerpo">${(p.cuerpo || []).map(x => `<p>${e(x)}</p>`).join("")}</div>${fuentes(p.fuentes)}<p class="nota">${IA}</p></article>${compartir(p.titulo, u)}<div data-anuncio="${e(p.cat)}" hidden></div>${mas(p, up)}` }));
}
const ult = (a, k) => { const v = (D[a] || {})[k]; return v ? Array.isArray(v[0]) ? [v.at(-1)[1], v.at(-1)[0]] : v : null; };
const usd = x => x >= 1e12 ? `US$ ${num(x / 1e12, 2)} billones` : x >= 1e9 ? `US$ ${num(x / 1e9, 0)} mil millones` : `US$ ${num(x / 1e6)} millones`;
for (const p of PAI) {
  const f = foto(p), fi = F[p.a] || {}, d = D[p.a] || {}, socios = l => l.map(([a, v]) => `${e(NOM[a] || a)} (${num(v)} %)`).join(", ");
  const filas = [["Capital", d.cap && e(d.cap)], ...[["Población", "pob", x => num(x)], ["Tamaño de la economía (PIB)", "pib", usd], ["PIB por persona, ajustado por costo de la vida", "pibpc", x => "$ " + num(x)], ["Crecimiento de la economía", "crec", x => num(x, 1) + " %"], ["Desempleo", "des", x => num(x, 1) + " %"], ["Inflación", "inf", x => num(x, 1) + " %"], ["Inversión en investigación", "id", x => num(x, 2) + " % del PIB"], ["Usa internet", "net", x => num(x, 1) + " % de la población"]].map(([t, k, g]) => { const v = ult(p.a, k); return [t, v && `${g(v[0])} <small>${v[1]}</small>`]; }),
    ["Principales compradores", fi.x && fi.x.s.length && socios(fi.x.s)], ["Principales exportaciones", fi.x && fi.x.p.length && e(fi.x.p.join(", "))], ["Principales proveedores", fi.m && fi.m.s.length && socios(fi.m.s)], ["Recursos naturales", fi.r && e(fi.r.join(", "))]].filter(x => x[1]);
  await writeFile(OUT + p.ruta, pagina({ ruta: p.ruta, titulo: p.titulo, resumen: p.resumen, img: f && f.src, fecha: p.fecha,
    ld: { "@context": "https://schema.org", "@type": "Article", headline: p.titulo, description: p.resumen, image: f ? [BASE + f.src] : undefined, datePublished: p.fecha, dateModified: p.fecha, inLanguage: "es-CL", isAccessibleForFree: true, about: { "@type": "Country", name: p.n }, author: persona, publisher: medio, mainEntityOfPage: BASE + p.ruta },
    cuerpo: (up, u) => `<p class="miga"><a href="${up}">Inicio</a> / <a href="${up}#mapas">Países</a></p><article><p class="cat">Análisis de países · ${e(p.n)}</p><h1>${e(p.titulo)}</h1><p class="res">${e(p.resumen)}</p><p class="meta">Por ${e(S.autor)} · <time datetime="${e(p.fecha)}">${fecha(p.fecha)}</time></p>${figura(f, up)}<div class="cuerpo"><h2>Sectores que mueven la economía de ${e(p.n)}</h2>${(p.sectores || []).map(s => `<p><b>${e(s.t)}.</b> ${e(s.d)}</p>`).join("")}${p.ciencia ? `<h2>Ciencia y tecnología</h2><p>${e(p.ciencia)}</p>` : ""}${p.riesgos ? `<h2>Riesgos</h2><p>${e(p.riesgos)}</p>` : ""}</div><h2>${e(p.n)} en cifras</h2><table><tbody>${filas.map(([t, v]) => `<tr><th scope="row">${t}</th><td>${v}</td></tr>`).join("")}</tbody></table><p class="nota">Cifras: Banco Mundial. Socios, productos y recursos: CIA World Factbook. Es información para orientarse, no una recomendación de inversión.</p><p style="margin:22px 0 0"><a class="btn" href="${up}?pais=${p.a}#mapas">Ver el mapa y las regiones de ${e(p.n)}</a></p>${fuentes(p.fuentes)}<p class="nota">${IA}</p></article>${compartir(p.titulo, u)}<div data-anuncio="Economía y comercio exterior" hidden></div>${mas(p, up)}` }));
}
await writeFile(OUT + "articulos/index.html", pagina({ ruta: "articulos/index.html", titulo: "Todos los artículos", resumen: "Análisis de política, economía, geopolítica, ciencia y tecnología, y perfiles de países.", tipo: "website",
  cuerpo: up => `<p class="miga"><a href="${up}">Inicio</a></p><h1>Todos los artículos</h1><h2>Artículos</h2><ul class="mas">${ART.map(x => { const f = foto(x); return `<li><a href="${up}${x.ruta}">${f ? `<img src="${up}${e(f.src)}" alt="" width="480" height="300" loading="lazy">` : ""}<small>${e(x.cat)}</small><b>${e(x.titulo)}</b></a></li>`; }).join("")}</ul>${PAI.length ? `<h2>Análisis de países</h2><ul class="mas">${PAI.map(x => { const f = foto(x); return `<li><a href="${up}${x.ruta}">${f ? `<img src="${up}${e(f.src)}" alt="" width="480" height="300" loading="lazy">` : ""}<small>${e(x.n)}</small><b>${e(x.titulo)}</b></a></li>`; }).join("")}</ul>` : ""}` }).replaceAll(BASE + "articulos/index.html", BASE + "articulos/"));
await writeFile(OUT + "acerca.html", pagina({ ruta: "acerca.html", titulo: "Acerca de Espacio 360", resumen: "Quién hace Espacio 360, cómo se eligen las noticias y qué fuentes se usan.", tipo: "website",
  cuerpo: () => `<p class="miga"><a href="./">Inicio</a></p><h1>Acerca de Espacio 360</h1><p class="res">${e(S.lema)}</p><div class="cuerpo"><h2>Quién lo hace</h2><p>${e(S.autor)}. ${e(S.autorDescripcion)}</p><h2>Cómo se publica</h2><p>Los titulares son una selección de lo que publican otros medios: se muestra el título, el medio y la fecha, y el enlace lleva a la nota original. Los artículos propios citan sus fuentes al final. Nada se publica sin la aprobación del autor.</p><h2>Uso de inteligencia artificial</h2><p>Los textos se preparan con ayuda de inteligencia artificial (Claude) y el autor los aprueba antes de publicarlos. Las imágenes son fotografías reales de uso libre, con su autor y licencia, y son de referencia: no siempre muestran el hecho exacto de la noticia.</p><h2>Datos</h2><p>Las cifras provienen del Banco Mundial, CIA World Factbook, Wikidata, el Instituto Nacional de Estadísticas, la Biblioteca del Congreso Nacional y la Subsecretaría de Relaciones Económicas Internacionales.</p><h2>Independencia</h2><p>Quien aporta o auspicia no decide qué se publica. La publicidad y los enlaces con comisión se identifican siempre.</p>${CONTADOR ? `<h2>Estadísticas de visitas</h2><p>Para saber cuánta gente lee el sitio se usa el contador GoatCounter. Registra la página vista, el sitio desde el que se llega, la ubicación aproximada, el idioma, el navegador, el sistema y el tamaño de la pantalla. No usa cookies, no guarda la dirección IP y no permite saber quién eres.</p>` : ""}${S.correo ? `<h2>Contacto y correcciones</h2><p><a href="mailto:${e(S.correo)}">${e(S.correo)}</a></p>` : ""}</div>` }));

const hoy = new Date().toISOString().slice(0, 10), nueva = TODO[0] ? TODO[0].fecha : hoy;
await writeFile(OUT + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[["", hoy], ["articulos/", nueva], ["acerca.html", ""], ...TODO.map(p => [p.ruta, p.fecha])].map(([r, f]) => `<url><loc>${BASE}${r}</loc>${f ? `<lastmod>${f}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
const REC = ART.filter(p => p.fuentes && Date.now() - Date.parse(p.fecha) < 3 * 864e5);
await writeFile(OUT + "noticias-sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${REC.map(p => `<url><loc>${BASE}${p.ruta}</loc><news:news><news:publication><news:name>Espacio 360</news:name><news:language>es</news:language></news:publication><news:publication_date>${p.fecha}</news:publication_date><news:title>${e(p.titulo)}</news:title></news:news></url>`).join("\n")}\n</urlset>\n`);
await writeFile(OUT + "rss.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>Espacio 360</title><link>${BASE}</link><description>${e(S.lema)}</description><language>es-cl</language><atom:link href="${BASE}rss.xml" rel="self" type="application/rss+xml"/>\n${TODO.slice(0, 30).map(p => { const f = foto(p); return `<item><title>${e(p.titulo)}</title><link>${BASE}${p.ruta}</link><guid isPermaLink="true">${BASE}${p.ruta}</guid><category>${e(p.cat)}</category><pubDate>${new Date(p.fecha + "T13:00:00Z").toUTCString()}</pubDate><description>${e(p.resumen)}</description>${f ? `<media:content url="${BASE}${e(f.src)}" medium="image" type="image/jpeg"/>` : ""}</item>`; }).join("\n")}\n</channel></rss>\n`);
await writeFile(OUT + "robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\nSitemap: ${BASE}noticias-sitemap.xml\n`);
await writeFile(OUT + CLAVE + ".txt", CLAVE);
const pub = ((S.publicidad || {}).adsense || "").match(/^ca-(pub-\d+)$/); if (pub) await writeFile(OUT + "ads.txt", `google.com, ${pub[1]}, DIRECT, f08c47fec0942fa0\n`);
// Marca de versión: así nadie ve una mezcla de archivos viejos y nuevos guardados en su navegador
const V = Date.now().toString(36);
for (const f of ["index.html", "acerca.html", "articulos/index.html", ...TODO.map(p => p.ruta)]) {
  const h = await readFile(OUT + f, "utf8");
  await writeFile(OUT + f, h.replace(/(<script src="(?:\.\.\/)?[\w-]+\.js)"/g, `$1?v=${V}"`).replace(/(href="(?:\.\.\/)?pagina\.css)"/g, `$1?v=${V}"`));
}
console.log("Páginas:", ART.length, "artículos y", PAI.length, "países");
