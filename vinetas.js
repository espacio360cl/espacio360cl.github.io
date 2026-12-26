// Viñetas de la portada: temperatura en Talca y fecha, con estética de computador antiguo.
// El tiempo viene de MET Norway (api.met.no, licencia CC BY 4.0) y se consulta como máximo cada 30 minutos.
{
  const D = {
    "sol": "....................../..........y.........../..........y.........../.....y..........y...../......y.kkkkkk.y....../.......kyyyyyyk......./......kywwyyyyyk....../......kywwyyyyyk....../...yy.kyyyyyyyyk.yy.../......kyyyyyyyok....../......kyyyyyyook....../......kyyyyyoook....../.......kyyyoook......./......y.kkkkkk.y....../.....y..........y...../..........y.........../..........y.........../......................",
    "luna": "....................../....................../........kk............/...w...kcck.........../......kcck.......w..../.....kccck............/....kccck............./....kccck............./....kccyck............/....kcycck............/....kycccck........w../....kccccyckkkk......./.....kccyccccyck....../......kyccccyck......./.......kcccyck......../........kkkkk........./....................../......................",
    "parcial": "..............y......./.........y.........y../..........y..kkk..y.../............kyyyk...../...........kwwyyyk..../........k.kywwyyyyk.../......kkwkkyyyyyyok.yy/.....kwwwwwkyyyyook.../....kwwwwwwwkyyook..../..kkkwwwwwwwkkkok...../.kwwwwwwwwwwwwwk..y.../.kwwwwwwwwwwwwwwk..y../.kwgwgwgwgwgwgwgk...../.kggggggggggggggk...../.kgggggggggggggk....../..kkkkkkkkkkkkk......./....................../......................",
    "lunube": "....................../....................../........kk............/...w...kcck.........../......kcck.......w..../.....kccck............/....kccck...k........./....kccck.kkwkk......./....kccyckwwwwwk....../....kcyckwwwwwwwk...../....kykkkwwwwwwwkkkw../....kkwwwwwwwwwwwwwk../.....kwwwwwwwwwwwwwwk./.....kgwgwgwgwgwgwgwk./.....kggggggggggggggk./.....kgggggggggggggk../......kkkkkkkkkkkkk.../......................",
    "nube": "..............k......./............kkgkk...../...........kgggggk..../..........kgggggggk.../........kkkgggggggkkk./.......kkwkkgggggggggk/......kwwwwwkggggggggg/.....kwwwwwwwkdgdgdgdg/...kkkwwwwwwwkkkdddddd/..kwwwwwwwwwwwwwkddddk/..kwwwwwwwwwwwwwwkkkk./..kwgwgwgwgwgwgwgk..../..kggggggggggggggk..../..kgggggggggggggk...../...kkkkkkkkkkkkk....../....................../....................../......................",
    "lluvia": "..........k.........../........kkgkk........./.......kgggggk......../......kgggggggk......./....kkkgggggggkkk...../...kgggggggggggggk..../...kggggggggggggggk.../...kdgdgdgdgdgdgdgk.../...kddddddddddddddk.../...kdddddddddddddk..../....kkkkkkkkkkkkk...../....................../......b...b...b......./.....b...b...b......../....................../........b...b...b...../.......b...b...b....../......................",
    "nieve": "..........k.........../........kkwkk........./.......kwwwwwk......../......kwwwwwwwk......./....kkkwwwwwwwkkk...../...kwwwwwwwwwwwwwk..../...kwwwwwwwwwwwwwwk.../...kgwgwgwgwgwgwgwk.../...kggggggggggggggk.../...kgggggggggggggk..../....kkkkkkkkkkkkk...../....................../......w.......w......./..........w.........../....................../....................../........w...w........./......................",
    "rayo": "..........k.........../........kkdkk........./.......kdddddk......../......kdddddddk......./....kkkdddddddkkk...../...kdddddddddddddk..../...kddddddddddddddk.../...kddddddddddddddk.../...kddddddddddddddk.../...kdddddddddddddk..../....kkkkkkkkkkkkk...../...........y........../..........y.........../.........yyy........../..........y.........../.........y............/........y............./......................",
    "niebla": "....................../....................../....................../....................../....wwwwwwwwwwwww...../....ggggggggggggg...../....................../..wwwwwwwwwwww......../..gggggggggggg......../....................../......wwwwwwwwwwwwww../......gggggggggggggg../....................../...wwwwwwwwwwwww....../...ggggggggggggg....../....................../....................../......................"
};
  const C = { k: "#1b1b2b", y: "#ffd93b", o: "#f79a1c", w: "#ffffff", g: "#c3cede", d: "#7f8da3", b: "#2f8cff", c: "#fff3b0" };
  const dibujo = n => {
    const f = D[n].split("/"); let r = "";
    f.forEach((l, y) => { for (let x = 0; x < l.length;) { const c = l[x]; let k = x + 1; while (l[k] === c) k++; if (c !== ".") r += `<path fill="${C[c]}" d="M${x} ${y}h${k - x}v1h${x - k}z"/>`; x = k; } });
    return `<svg viewBox="0 0 ${f[0].length} ${f.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  };
  // código de MET Norway → dibujo, fondo y palabra
  const tipo = s => {
    const noche = /_night|_polartwilight/.test(s);
    if (/thunder/.test(s)) return ["rayo", "gris", "Tormenta"];
    if (/snow|sleet/.test(s)) return ["nieve", "gris", "Nieve"];
    if (/rain/.test(s)) return ["lluvia", "gris", /light/.test(s) ? "Llovizna" : "Lluvia"];
    if (/fog/.test(s)) return ["niebla", "gris", "Neblina"];
    if (/partlycloudy/.test(s)) return noche ? ["lunube", "noche", "Algo nublado"] : ["parcial", "cielo", "Algo nublado"];
    if (/cloudy/.test(s)) return ["nube", noche ? "noche" : "gris", "Nublado"];
    return noche ? ["luna", "noche", "Despejado"] : ["sol", "cielo", /fair/.test(s) ? "Casi despejado" : "Despejado"];
  };
  const caja = document.getElementById("vinetas"), Z = "America/Santiago";
  const parte = (o, d) => new Intl.DateTimeFormat("es-CL", { timeZone: Z, ...o }).format(d);
  const May = t => t[0].toUpperCase() + t.slice(1);
  let tiempo = null;
  function pinta() {
    const h = new Date();
    const f = `<div class="vin fecha"><div class="vt">${May(parte({ weekday: "long" }, h))}</div><div class="vc"><b>${parte({ day: "numeric" }, h)}</b><span>${May(parte({ month: "long" }, h))}<br><i>${parte({ year: "numeric" }, h)}</i></span></div></div>`;
    let t = "";
    if (tiempo) { const [d, fondo, texto] = tipo(tiempo.s); t = `<div class="vin tiempo ${fondo}" title="Datos: MET Norway"><div class="vt">Talca</div><div class="vc">${dibujo(d)}<span><b>${Math.round(tiempo.t)}°</b>${texto}</span></div></div>`; }
    caja.innerHTML = t + f; caja.hidden = false;
  }
  async function busca() {
    try { const g = JSON.parse(localStorage.getItem("tiempo360") || "null"); if (g && Date.now() - g.h < 18e5) { tiempo = g; return pinta(); } } catch {}
    try {
      const r = await fetch("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-35.43&lon=-71.66"); if (!r.ok) throw 0;
      const L = (await r.json()).properties.timeseries, x = L.filter(e => Date.parse(e.time) <= Date.now() + 18e5).pop() || L[0];
      const s = (x.data.next_1_hours || x.data.next_6_hours || {}).summary;
      tiempo = { t: x.data.instant.details.air_temperature, s: s ? s.symbol_code : "cloudy", h: Date.now() };
      try { localStorage.setItem("tiempo360", JSON.stringify(tiempo)); } catch {}
    } catch { tiempo = null; }
    pinta();
  }
  if (caja) { pinta(); busca(); setInterval(busca, 18e5); }
}
