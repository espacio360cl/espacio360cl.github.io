// =====================================================================
//  MAPA DEL MUNDO — fichas de todos los países y de sus regiones.
//  Datos: mundo/datos.json (Banco Mundial), mundo/fichas.json (CIA World
//  Factbook), mundo/reg/XX.json (Wikidata), mundo/tendencias.json (análisis
//  propios aprobados por el autor) y mundo/geo/XX.json (Natural Earth).
// =====================================================================
{
const MU = window.MUNDO;
const $ = s => document.querySelector(s), NS = "http://www.w3.org/2000/svg";
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (x, d = 0) => Number(x).toLocaleString("es-CL", { minimumFractionDigits: d, maximumFractionDigits: d });
const traer = u => fetch(u, { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null);
const enlace = u => /^https:\/\//.test(String(u)) ? u : "#";
let DN; try { DN = new Intl.DisplayNames(["es"], { type: "region" }); } catch {}
const porA = {}; MU.paises.forEach((p, i) => { if (p.a && !(p.a in porA)) porA[p.a] = i; });
const PROPIO = { XC: "Norte de Chipre", XS: "Somalilandia", XJ: "Baikonur", XK: "Kosovo" };
const nombre = a => { if (PROPIO[a]) return PROPIO[a]; try { const n = DN && DN.of(a); if (n && n !== a) return n; } catch {} return porA[a] != null ? MU.paises[porA[a]].n : a; };

// Destinos de las exportaciones de Chile (SUBREI, 2025, US$ millones y %)
const DEST = Object.fromEntries([["CN", 38969, 35.4], ["US", 18371, 16.7], ["JP", 8580, 7.8], ["KR", 5015, 4.6], ["BR", 4894, 4.4], ["IN", 4069, 3.7], ["NL", 2174, 2.0], ["PE", 2174, 2.0], ["ES", 2097, 1.9], ["MX", 1963, 1.8]].map(([a, mm, p], i) => [a, { mm, p, pos: i + 1 }]));
let D = {}, F = {}, T = {}, sel = "CL", modo = "pob", pedido = 0;

const dato = (a, k) => (D[a] || {})[k];
const ult = (a, k) => { const v = dato(a, k); return !v ? null : Array.isArray(v[0]) ? [v.at(-1)[1], v.at(-1)[0]] : v; };
const media = l => l.reduce((s, x) => s + x[1], 0) / l.length;
const base = (a, k) => ((F[a] || {}).b || {})[k];
const pob = a => ult(a, "pob") || base(a, "pob");
const pibpc = a => ult(a, "pibpc") || base(a, "pibpc");
const crec5 = a => { const s = dato(a, "crec"); return s && s.length >= 5 ? media(s.slice(-5)) : null; };

const RAMPA = ["#dcefcf", "#a9d98a", "#6fbf47", "#3f8f26", "#1f5a16"];
const MODOS = {
  pob: { t: "Población", v: a => (pob(a) || [])[0], c: [5e6, 2e7, 6e7, 2e8], f: x => num(x / 1e6) + " mill.", l: "Habitantes" },
  pibpc: { t: "PIB por persona", v: a => (pibpc(a) || [])[0], c: [5000, 15000, 30000, 60000], f: x => "$" + num(x), l: "Dólares por habitante al año, ajustados por el costo de la vida" },
  crec: { t: "Crecimiento", v: crec5, c: [0, 2, 4, 6], f: x => num(x) + " %", l: "Crecimiento promedio anual del PIB en los últimos 5 años con dato" },
  prod: { t: "Productividad", v: a => (ult(a, "prod") || [])[0], c: [15000, 35000, 70000, 110000], f: x => "$" + num(x), l: "Lo que produce al año, en promedio, cada persona que trabaja (dólares comparables entre países)" },
  chile: { t: "Ventas de Chile", v: a => (DEST[a] || {}).p, c: [2, 4, 10, 20], f: x => num(x) + " %", l: "Parte de las exportaciones chilenas de 2025 que fue a cada país (10 principales destinos)" },
};
const clase = (v, c) => c.filter(x => v >= x).length;

// ---------- mapa mundial
const svg = $("#mapaMu"); svg.setAttribute("viewBox", `0 0 ${MU.w} ${MU.h}`);
const el = (t, at) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); return e; };
const gP = el("g", {}), gC = el("g", {}); svg.append(gP, gC);
const caminos = MU.paises.map(p => {
  const e = el("path", { d: p.d, class: p.a ? "p" : "", "data-a": p.a || "" }), t = el("title", {}); t.textContent = p.a ? nombre(p.a) : p.n; e.append(t); gP.append(e);
  if (p.x) { const c = el("circle", { cx: p.x, cy: p.y, r: 2.6, class: "p", "data-a": p.a }), u = el("title", {}); u.textContent = nombre(p.a); c.append(u); gC.append(c); e._c = c; }
  return e;
});
function pintar() {
  const m = MODOS[modo];
  caminos.forEach((e, i) => {
    const p = MU.paises[i], v = p.a ? m.v(p.a) : null, col = modo === "chile" && p.a === "CL" ? "var(--fondo)" : v == null ? "light-dark(#d4dadd,#2e4046)" : RAMPA[clase(v, m.c)];
    e.style.fill = col; if (e._c) { e._c.style.fill = col; e._c.classList.toggle("sel", p.a === sel); }
    e.classList.toggle("sel", !!p.a && p.a === sel);
  });
  const s = caminos[porA[sel]]; if (s) gP.append(s);
  $("#leyendaMu").innerHTML = RAMPA.map((c, i) => `<span><i style="background:${c}"></i>${i === 0 ? "menos de " + m.f(m.c[0]) : i === 4 ? m.f(m.c[3]) + " o más" : m.f(m.c[i - 1]) + " a " + m.f(m.c[i])}</span>`).join("") + `<span><i style="background:light-dark(#d4dadd,#2e4046)"></i>sin dato</span><span style="flex-basis:100%">${esc(m.l)}</span>`;
}
$("#modoMu").innerHTML = "<span>Colorear por:</span>" + Object.entries(MODOS).map(([k, m]) => `<button data-m="${k}" aria-pressed="${k === modo}">${m.t}</button>`).join("");
$("#modoMu").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; modo = b.dataset.m; document.querySelectorAll("#modoMu [data-m]").forEach(x => x.setAttribute("aria-pressed", x === b)); pintar(); });
const ZONAS = { Mundo: [0, 0, MU.w, MU.h], América: [130, 20, 330, 420], Europa: [430, 30, 190, 125], África: [420, 150, 260, 230], Asia: [560, 50, 340, 270], Oceanía: [760, 230, 240, 190] };
$("#zonaMu").innerHTML = "<span>Acercar a:</span>" + Object.keys(ZONAS).map((z, i) => `<button data-z="${z}" aria-pressed="${!i}">${z}</button>`).join("");
$("#zonaMu").addEventListener("click", e => {
  const b = e.target.closest("[data-z]"); if (!b) return; const z = ZONAS[b.dataset.z];
  svg.setAttribute("viewBox", z.join(" ")); svg.style.setProperty("--k", z[2] / MU.w);
  gC.querySelectorAll("circle").forEach(c => c.setAttribute("r", Math.max(.8, 2.6 * Math.pow(z[2] / MU.w, .8))));
  document.querySelectorAll("#zonaMu [data-z]").forEach(x => x.setAttribute("aria-pressed", x === b));
});
svg.addEventListener("click", e => { const p = e.target.closest("[data-a]"); if (p && p.dataset.a) elegir(p.dataset.a); });
const lista = Object.keys(porA).filter(a => a !== "AQ").sort((x, y) => nombre(x).localeCompare(nombre(y), "es"));
$("#selPais").innerHTML = lista.map(a => `<option value="${a}">${esc(nombre(a))}</option>`).join("");
$("#selPais").value = sel;
$("#selPais").addEventListener("change", e => elegir(e.target.value));

// ---------- gráficos pequeños
function linea(s, f) {
  const W = 320, H = 96, v = s.map(x => x[1]), mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1, x = i => 6 + (W - 12) * i / (s.length - 1), y = q => 22 + (H - 46) * (1 - (q - mn) / r);
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="De ${f(v[0])} en ${s[0][0]} a ${f(v.at(-1))} en ${s.at(-1)[0]}"><polyline points="${s.map((q, i) => x(i).toFixed(1) + "," + y(q[1]).toFixed(1)).join(" ")}"/>${s.map((q, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(q[1]).toFixed(1)}" r="${i === s.length - 1 ? 4 : 2}"><title>${q[0]}: ${f(q[1])}</title></circle>`).join("")}<text x="4" y="${H - 6}">${s[0][0]} · ${f(v[0])}</text><text x="${W - 4}" y="${H - 6}" text-anchor="end">${s.at(-1)[0]} · ${f(v.at(-1))}</text></svg>`;
}
function columnas(s, f) {
  s = s.slice(-12); const W = 320, H = 120, v = s.map(x => x[1]), mx = Math.max(0, ...v), mn = Math.min(0, ...v), r = mx - mn || 1, h = H - 44, y0 = 18 + h * mx / r, w = (W - 8) / s.length;
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.map(q => q[0] + ": " + f(q[1])).join("; ")}">${s.map((q, i) => { const a = Math.abs(q[1]) / r * h, y = q[1] >= 0 ? y0 - a : y0, X = 4 + i * w; return `<rect class="${q[1] < 0 ? "neg" : ""}" x="${(X + 2).toFixed(1)}" y="${y.toFixed(1)}" width="${(w - 4).toFixed(1)}" height="${Math.max(1, a).toFixed(1)}" rx="2"><title>${q[0]}: ${f(q[1])}</title></rect><text class="v" x="${(X + w / 2).toFixed(1)}" y="${(q[1] >= 0 ? y - 4 : y + a + 11).toFixed(1)}" text-anchor="middle">${num(q[1], 1)}</text>`; }).join("")}<text x="4" y="${H - 2}">${s[0][0]}</text><text x="${W - 4}" y="${H - 2}" text-anchor="end">${s.at(-1)[0]}</text></svg>`;
}
const barras = (l, col) => { const mx = Math.max(...l.map(x => x[1])); return l.map(([a, v]) => `<div class="fila btn-fila" role="button" tabindex="0" data-a="${a}"><span>${esc(nombre(a))}</span><span class="bar"><i style="width:${(64 * v / mx).toFixed(1)}%;background:${col}"></i><em>${num(v)} %</em></span></div>`).join(""); };
const chips = l => `<ul class="chipsm">${l.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
const fila = (t, v, exp) => v ? `<div class="df"><dt>${t}</dt><dd>${v}${exp ? `<small>${exp}</small>` : ""}</dd></div>` : "";
const con = (a, k, f, s = "") => { const v = ult(a, k); return v ? `${f(v[0])}${s} <span class="an">${v[1]}</span>` : ""; };
const usd = x => x >= 1e12 ? "US$ " + num(x / 1e12, 2) + " billones" : x >= 1e9 ? "US$ " + num(x / 1e9, x < 1e10 ? 1 : 0) + " mil millones" : "US$ " + num(x / 1e6) + " millones";

// ---------- tendencias calculadas a partir de los datos
function tendencias(a) {
  const L = [], pon = (s, t) => L.push([s, t]), sig = (x, u) => x > u ? "sube" : x < -u ? "baja" : "igual";
  const c = dato(a, "crec"); if (c && c.length >= 10) { const x = media(c.slice(-5)), y = media(c.slice(-10, -5)); pon(sig(x - y, .3), `La economía creció en promedio <b>${num(x, 1)} % al año</b> entre ${c.at(-5)[0]} y ${c.at(-1)[0]}, ${Math.abs(x - y) <= .3 ? "casi lo mismo que" : x > y ? "más rápido que" : "más lento que"} en los cinco años anteriores (${num(y, 1)} %).`); }
  const cambio = (k, n) => { const s = dato(a, k); if (!s || s.length < 6) return null; const f = s.at(-1), i = s.find(x => x[0] >= f[0] - n) || s[0]; return f[0] - i[0] >= 5 ? { f, i, d: f[1] - i[1], p: 100 * (f[1] / i[1] - 1) } : null; };
  const p = cambio("prod", 10); if (p) pon(sig(p.p, 2), `Cada persona que trabaja produce hoy <b>${num(Math.abs(p.p), 0)} % ${p.p >= 0 ? "más" : "menos"}</b> que en ${p.i[0]}. Es la medida más usada de productividad.`);
  const m = cambio("minr", 10); if (m && Math.max(m.f[1], m.i[1]) >= 1) pon(sig(m.d, .4), `Las ganancias de la minería metálica y los fosfatos equivalían en ${m.f[0]} al <b>${num(m.f[1], 1)} % del PIB</b>; en ${m.i[0]} eran ${num(m.i[1], 1)} %. No incluye diamantes, litio ni carbón.`);
  const n = cambio("man", 10); if (n) pon(sig(n.d, .7), `La industria manufacturera pesa <b>${num(n.f[1], 1)} % del PIB</b>, frente a ${num(n.i[1], 1)} % en ${n.i[0]}.`);
  const s = cambio("ser", 10); if (s) pon(sig(s.d, 1), `Los servicios representan <b>${num(s.f[1], 1)} % del PIB</b> (${num(s.i[1], 1)} % en ${s.i[0]}).`);
  const i = dato(a, "ied"); if (i && i.length >= 8) { const x = media(i.slice(-3)), y = media(i.slice(-8, -3)); pon(sig(x - y, .4), `La inversión extranjera directa llegó a <b>${num(x, 1)} % del PIB</b> en el promedio de los últimos tres años con dato, contra ${num(y, 1)} % en los cinco previos.`); }
  const d = cambio("id", 10); if (d) pon(sig(d.d, .08), `El país destina <b>${num(d.f[1], 2)} % del PIB</b> a investigación y desarrollo (${num(d.i[1], 2)} % en ${d.i[0]}).`);
  return L;
}
const FLECHA = { sube: "&#9650;", baja: "&#9660;", igual: "&#9654;" }, DICE = { sube: "Sube", baja: "Baja", igual: "Estable" };

// ---------- foto del análisis
function fotoPais(an) { const E = window.ESPACIO_FOTO, f = E && an.imagen && E.de({ imagen: an.imagen }); return f ? `<figure class="fpais"><img src="${esc(f.src)}" alt="${esc(f.alt)}" width="960" height="540" loading="lazy"><figcaption>${E.pie(f)}</figcaption></figure>` : ""; }
addEventListener("espacio:fotos", () => { if (T[sel]) ficha(); });

// ---------- ficha del país
function ficha() {
  const a = sel, f = F[a] || {}, d = D[a] || {}, p = MU.paises[porA[a]] || {}, n = esc(nombre(a)), P = pob(a), Q = pibpc(a), t = tendencias(a), an = T[a];
  const pc = x => num(x, 1) + " %", capital = d.cap || f.c, area = ((f.b || {}).area || [])[0], de = DEST[a];
  const paneles = [];
  const gente = fila("Población", P ? `${num(P[0])} <span class="an">${P[1]}</span>` : "") + fila("Crecimiento de la población", con(a, "cpob", x => num(x, 1), " % al año")) + fila("Superficie", area ? num(area) + " km²" : "") + fila("Densidad", con(a, "dens", x => num(x, x < 100 ? 1 : 0), " hab/km²"), "Habitantes por cada kilómetro cuadrado") + fila("Vive en ciudades", con(a, "urb", pc)) + fila("Menores de 15 años", con(a, "jov", pc)) + fila("De 65 años o más", con(a, "may", pc)) + fila("Esperanza de vida", con(a, "vida", x => num(x, 1), " años"));
  if (gente) paneles.push(["Población", `<dl class="dl">${gente}</dl>`]);
  const eco = fila("Tamaño de la economía (PIB)", con(a, "pib", usd), "Valor de todo lo que se produce en un año") + fila("PIB por persona", Q ? `$ ${num(Q[0])} <span class="an">${Q[1]}</span>` : "", "Dólares ajustados por el costo de la vida") + fila("Desempleo", con(a, "des", pc)) + fila("Inflación", con(a, "inf", pc), "Cuánto subieron los precios en el año");
  const cr = dato(a, "crec"); if (eco || cr) paneles.push(["Economía", `<dl class="dl">${eco}</dl>${cr && cr.length > 2 ? `<p class="gt">Crecimiento de la economía, % por año</p>${columnas(cr, x => num(x, 1) + " %")}` : ""}`]);
  if (f.x && (f.x.s.length || f.x.p.length)) paneles.push(["A quién le vende", `${de ? `<p class="nota2">Es el <b>destino n.° ${de.pos}</b> de Chile: en 2025 le compró US$ ${num(de.mm)} millones (${num(de.p, 1)} % de lo que Chile exportó).</p>` : ""}${barras(f.x.s, "#3f8f26")}<p class="gt">Principales productos que exporta</p>${chips(f.x.p)}<dl class="dl">${fila("Exportaciones totales", con(a, "expo", usd)) + fila("Peso en su economía", con(a, "expz", pc, " del PIB"))}</dl><p class="pie">Socios y productos: ${f.x.a || "s/f"}</p>`]);
  if (f.m && (f.m.s.length || f.m.p.length)) paneles.push(["A quién le compra", `${barras(f.m.s, "#2262b8")}<p class="gt">Principales productos que importa</p>${chips(f.m.p)}<dl class="dl">${fila("Importaciones totales", con(a, "impo", usd))}</dl><p class="pie">Socios y productos: ${f.m.a || "s/f"}</p>`]);
  const rent = fila("Ganancias de la minería metálica", con(a, "minr", pc, " del PIB"), "Con fosfatos; sin diamantes, litio ni carbón") + fila("Ganancias del petróleo", con(a, "petr", pc, " del PIB")) + fila("Ganancias forestales", con(a, "bosq", pc, " del PIB"));
  if (f.r || rent) paneles.push(["Recursos naturales", `${f.r ? chips(f.r) : ""}${rent ? `<dl class="dl">${rent}</dl><p class="pie">«Ganancias» es lo que queda al restar el costo de extraer el recurso a su valor de venta.</p>` : ""}`]);
  const pr = dato(a, "prod"), S = [["Agricultura", "agr", "#6fbf47"], ["Industria y minería", "ind", "#2262b8"], ["Servicios", "ser", "#46a6e6"]].map(([x, k, c]) => [x, (ult(a, k) || [])[0], c]).filter(x => x[1] != null);
  if (pr || S.length) paneles.push(["Productividad y sectores", `${pr && pr.length > 2 ? `<p class="gt">Producción anual por persona ocupada</p>${linea(pr, x => "$" + num(x))}` : ""}${S.length ? `<p class="gt">De qué vive su economía, % del PIB</p>${S.map(([x, v, c]) => `<div class="fila"><span>${x}</span><span class="bar"><i style="width:${(v * .68).toFixed(1)}%;background:${c}"></i><em>${num(v, 1)} %</em></span></div>`).join("")}` : ""}`]);
  const ci = fila("Inversión en investigación", con(a, "id", x => num(x, 2), " % del PIB")) + fila("Patentes de residentes", con(a, "pat", num), "Solicitudes en un año") + fila("Artículos científicos", con(a, "art", num), "Publicados en un año") + fila("Exportaciones de alta tecnología", con(a, "hitec", pc), "Parte de sus exportaciones industriales") + fila("Usa internet", con(a, "net", pc, " de la población"));
  if (ci) paneles.push(["Ciencia y tecnología", `<dl class="dl">${ci}</dl>`]);
  $("#fichaMu").innerHTML = `
    <div class="mcab"><h3>${n}</h3><p>${[capital ? "Capital: " + esc(capital) : "", esc(p.c || "")].filter(Boolean).join(" · ")}</p></div>
    ${an ? `<div class="panel analisis"><h4>Hacia dónde va</h4>${fotoPais(an)}<p class="lead">${esc(an.resumen)}</p><div class="agrid">${(an.sectores || []).map(s => `<div><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div>`).join("")}</div>${an.ciencia ? `<p><b>Ciencia y tecnología:</b> ${esc(an.ciencia)}</p>` : ""}${an.riesgos ? `<p><b>Riesgos:</b> ${esc(an.riesgos)}</p>` : ""}<p class="pie">Análisis del ${esc(new Date(an.fecha + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }))}. Fuentes: ${(an.fuentes || []).map(x => `<a href="${esc(enlace(x.url))}" target="_blank" rel="noopener">${esc(x.t)}</a>`).join("; ")}.</p></div>` : ""}
    ${t.length ? `<div class="panel tend"><h4>Tendencias en los datos</h4><ul>${t.map(([s, x]) => `<li class="${s}"><span aria-label="${DICE[s]}" title="${DICE[s]}">${FLECHA[s]}</span><p>${x}</p></li>`).join("")}</ul><p class="pie">Calculadas con las series del Banco Mundial. Sirven para orientarse; no son una recomendación de inversión.</p></div>` : ""}
    <div class="mgrid">${paneles.map(([h, c]) => `<section class="panel"><h4>${h}</h4>${c}</section>`).join("") || `<div class="panel"><p>No hay estadísticas internacionales disponibles para este territorio.</p></div>`}</div>
    <div id="regs" class="panel"></div>`;
  regiones(a);
}
$("#fichaMu").addEventListener("click", e => { const f = e.target.closest("[data-a]"); if (f && porA[f.dataset.a] != null) { elegir(f.dataset.a); $("#tab-mundo").scrollIntoView(); } });
$("#fichaMu").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-a],[data-r]")) { e.preventDefault(); e.target.click(); } });

// ---------- regiones del país
async function regiones(a) {
  const yo = ++pedido, caja = $("#regs"); caja.innerHTML = `<h4>Regiones</h4><p class="ayuda">Cargando el mapa…</p>`;
  const [g, r] = await Promise.all([traer(`mundo/geo/${a}.json`), traer(`mundo/reg/${a}.json`)]);
  if (yo !== pedido) return;
  if (!g || !g.r.length) { caja.innerHTML = `<h4>Regiones</h4><p class="ayuda">Este territorio no tiene divisiones internas en la fuente del mapa.</p>`; return; }
  const R = g.r.map(x => ({ ...x, ...((r || {})[x.q] || {}) })), conP = R.filter(x => x.p).sort((x, y) => y.p - x.p), tot = conP.reduce((s, x) => s + x.p, 0);
  const cortes = conP.length > 4 ? [.2, .4, .6, .8].map(q => conP[conP.length - 1 - Math.floor(conP.length * q)].p) : [];
  const col = x => !x.p || !cortes.length ? "light-dark(#b9d9a6,#3d6b2c)" : RAMPA[clase(x.p, cortes)];
  let s = R.indexOf(conP[0] || R[0]);
  caja.innerHTML = `<h4>Las ${R.length} divisiones de ${esc(nombre(a))}</h4><p class="ayuda">Toca una en el mapa o búscala en la lista.${conP.length ? " Más oscuro, más población. El año de cada dato puede variar entre regiones." : ""}</p>
    <div class="rgrid"><div><svg id="mapaReg" viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="Mapa de las divisiones de ${esc(nombre(a))}">${R.map((x, i) => x.d ? `<path d="${x.d}" data-r="${i}" style="fill:${col(x)}"><title>${esc(x.n)}</title></path>` : "").join("")}</svg></div>
    <div><label class="sel" for="selReg">Buscar una región</label><select id="selReg">${R.map((x, i) => `<option value="${i}">${esc(x.n)}</option>`).join("")}</select><div id="fichaReg"></div>
    ${conP.length > 1 ? `<p class="gt">Ordenadas por población</p><div class="rlist">${conP.slice(0, 60).map(x => `<div class="fila btn-fila" role="button" tabindex="0" data-r="${R.indexOf(x)}"><span>${esc(x.n)}</span><span class="bar"><i style="width:${(58 * x.p / conP[0].p).toFixed(1)}%;background:${col(x)}"></i><em>${num(x.p)}</em></span></div>`).join("")}</div>` : ""}</div></div>`;
  const ver = i => {
    s = +i; const x = R[s];
    caja.querySelectorAll("#mapaReg path").forEach(p => p.classList.toggle("sel", +p.dataset.r === s)); const q = caja.querySelector(`#mapaReg path[data-r="${s}"]`); if (q) q.parentNode.append(q);
    $("#selReg").value = s;
    const lugar = x.p ? conP.indexOf(x) + 1 : 0;
    $("#fichaReg").innerHTML = `<h5>${esc(x.n)}</h5><p class="sub2">${[x.t, x.l && x.l !== x.n ? "nombre local: " + x.l : ""].filter(Boolean).map(esc).join(" · ")}</p><dl class="dl">${fila("Población", x.p ? `${num(x.p)}${x.f ? ` <span class="an">${x.f}</span>` : ""}` : "", lugar ? `Lugar ${lugar} de ${conP.length} en el país${tot && conP.length === R.length ? `, ${num(100 * x.p / tot, 1)} % del total` : ""}` : "") + fila("Superficie", x.a ? num(x.a, x.a < 100 ? 1 : 0) + " km²" : "") + fila("Densidad", x.p && x.a ? num(x.p / x.a, 1) + " hab/km²" : "") + fila("Capital", x.c && x.c !== x.n ? esc(x.c) : "") + fila("Desarrollo humano", x.h ? `${num(x.h, 3)}${x.hf ? ` <span class="an">${x.hf}</span>` : ""}` : "", "De 0 a 1: resume salud, educación e ingresos")}</dl>${!x.p && !x.a ? `<p class="ayuda">Todavía no hay datos para esta división en la fuente.</p>` : ""}${x.q ? `<p class="pie"><a href="https://www.wikidata.org/wiki/${esc(x.q)}" target="_blank" rel="noopener">Ver la fuente en Wikidata</a></p>` : ""}`;
  };
  caja.onclick = e => { const p = e.target.closest("[data-r]"); if (p) ver(p.dataset.r); };
  $("#selReg").addEventListener("change", e => ver(e.target.value));
  ver(s);
}
function elegir(a) { sel = a; $("#selPais").value = a; pintar(); ficha(); }

let cargado = false;
async function iniciar() {
  if (cargado) return; cargado = true;
  pintar(); $("#fichaMu").innerHTML = `<p class="ayuda">Cargando los datos del mundo…</p>`;
  const [d, f, t] = await Promise.all([traer("mundo/datos.json"), traer("mundo/fichas.json"), traer("mundo/tendencias.json")]);
  // XC, XS y XJ son grupos de países en el Banco Mundial, no los territorios de este mapa
  D = (d && d.paises) || {}; ["XC", "XS", "XJ"].forEach(a => delete D[a]); F = f || {}; T = t || {};
  if (d) $("#actMu").textContent = "Datos del Banco Mundial y Wikidata revisados el " + new Date(d.actualizado).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }) + ".";
  // La ficha aparece al tocar un país; así el mapa del Maule queda justo debajo del mundo
  pintar(); $("#fichaMu").innerHTML = "";
}
document.querySelector('[data-tab="mundo"]').addEventListener("click", iniciar);
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); iniciar(); } }, { rootMargin: "400px" }).observe($("#mapaMu"));
window.abrirPais = a => { document.querySelector('[data-tab="mundo"]').click(); iniciar().then(() => elegir(a)); };
{ const a = (new URLSearchParams(location.search).get("pais") || "").toUpperCase(); if (porA[a] != null) window.abrirPais(a); } // enlace directo: ?pais=IN#mapas
addEventListener("claude:export", e => cargado && e.detail.setRows("#mapaMu", lista.map(a => ({ "País": nombre(a), "Población": (pob(a) || [])[0] ?? "", "PIB por persona": (pibpc(a) || [])[0] ?? "", "Crecimiento 5 años (%)": crec5(a) ?? "" }))));
}
