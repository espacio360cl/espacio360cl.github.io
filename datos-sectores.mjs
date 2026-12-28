// =====================================================================
//  RUBROS DE LA ECONOMÍA — cuánto produce cada país, para los rankings
//  del mapa del mundo. Lo llama datos-mundo.mjs y se renueva una vez al mes.
//  Fuentes: Banco Mundial (valor agregado, rentas y pesca) y, a través de
//  Our World in Data, FAO (carne) y ONU Turismo (visitantes).
//  Resultado: mundo/sectores.json   ·   Forzar: node datos-sectores.mjs --ya
// =====================================================================
import { readFile, writeFile } from "node:fs/promises";
const previo = await readFile("mundo/sectores.json", "utf8").then(JSON.parse).catch(() => null);
const dias = previo ? (Date.now() - Date.parse(previo.actualizado)) / 864e5 : 999;
if (dias < 28 && !process.argv.includes("--ya")) console.log("Rubros al día.");
else {
  const UA = "Espacio360/1.0 (https://espacio360cl.github.io; sitio educativo)", hoy = new Date().getFullYear(), S = {}, iso = {};
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  const pedir = async (u, n = 3) => { for (let i = 1; ; i++) try { const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error("HTTP " + r.status); return await r.text(); } catch (e) { if (i >= n) throw e; await pausa(4000 * i); } };
  const reales = new Set(Object.keys(JSON.parse(await readFile("mundo/datos.json", "utf8")).paises));
  const banco = async cod => {
    const r = JSON.parse(await pedir(`https://api.worldbank.org/v2/country/all/indicator/${cod}?format=json&per_page=20000&date=${hoy - 9}:${hoy}`)), o = {};
    for (const x of r[1] || []) { const a = x.country?.id; if (x.value == null || !reales.has(a)) continue; iso[x.countryiso3code] = a; (o[a] ||= {})[+x.date] = x.value; }
    return o;
  };
  const ultimo = o => Object.fromEntries(Object.entries(o).map(([a, v]) => { const y = Math.max(...Object.keys(v)); return [a, [Math.round(v[y]), y]]; }).filter(x => x[1][0] > 0));
  const guarda = async (k, f) => { try { S[k] = await f(); console.log("✓", k, Object.keys(S[k]).length); if (Object.keys(S[k]).length < 40) throw new Error("muy pocos países"); } catch (e) { console.log("✗", k, e.message); if (previo?.s[k]) S[k] = previo.s[k]; else delete S[k]; } await pausa(300); };
  let pib = {}; try { pib = await banco("NY.GDP.MKTP.CD"); } catch (e) { console.log("✗ pib", e.message); }
  for (const [k, c] of Object.entries({ agr: "NV.AGR.TOTL.CD", ind: "NV.IND.TOTL.CD", man: "NV.IND.MANF.CD", ser: "NV.SRV.TOTL.CD", pes: "ER.FSH.PROD.MT" })) await guarda(k, async () => ultimo(await banco(c)));
  // Rentas: el Banco Mundial las da en % del PIB; se multiplican por el PIB del mismo año
  for (const [k, c] of Object.entries({ min: "NY.GDP.MINR.RT.ZS", pet: "NY.GDP.PETR.RT.ZS", bos: "NY.GDP.FRST.RT.ZS" })) await guarda(k, async () => {
    const o = await banco(c), r = {}; for (const a in o) for (const y in o[a]) if (pib[a]?.[y]) (r[a] ||= {})[y] = o[a][y] / 100 * pib[a][y]; return ultimo(r);
  });
  for (const [k, g] of Object.entries({ gan: "meat-production-tonnes", tur: "international-tourist-trips" })) await guarda(k, async () => {
    const l = (await pedir(`https://ourworldindata.org/grapher/${g}.csv?v=1&csvType=full&useColumnShortNames=true`)).trim().split(/\r?\n/), o = {};
    for (const f of l.slice(1)) { const m = f.match(/,([A-Z]{3}),(\d{4}),([\d.eE+-]+)/), a = m && iso[m[1]]; if (a && +m[2] >= hoy - 9) (o[a] ||= {})[+m[2]] = +m[3]; }
    return ultimo(o);
  });
  if (Object.keys(S).length) await writeFile("mundo/sectores.json", JSON.stringify({ actualizado: new Date().toISOString(), s: S }) + "\n");
}
