// Diseñar: editor de imágenes de Espacio 360 (fotos, filtros, recorte, texto, formas, collage y marcos).
// Todo ocurre en el computador o teléfono de cada persona: ninguna foto se sube a internet.
// El motor es Fabric.js (fabric.min.js, licencia MIT) y se carga solo al abrir esta ventana.
// Los PDF se abren con PDF.js (pdf.min.js y pdf.worker.min.js, licencia Apache 2.0), que se carga solo al adjuntar uno.
{
  const sec = document.getElementById("disenar"), $d = s => sec.querySelector(s), mesa = $d("#dsMesa");
  let F, c, W = 1080, H = 1080, z = 1, listo = false, panel = "inicio", hist = [], pos = -1, quieto = false, recorte = null, celda = null, trazo = { color: "#d5121e", ancho: 14 };
  const e = t => String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const TAM = [["Cuadrado (Instagram)", 1080, 1080], ["Historia o reel", 1080, 1920], ["Miniatura de YouTube", 1280, 720], ["Noticia para compartir", 1200, 630], ["Portada de Facebook", 1640, 624], ["Afiche A4 vertical", 1240, 1754], ["Hoja A4 horizontal", 1754, 1240]];
  const LETRAS = ["Montserrat", "Archivo", "Source Serif 4", "Anton", "Bebas Neue", "Oswald", "Playfair Display", "Lobster", "Pacifico", "Caveat", "Rajdhani", "Pixelify Sans", "Press Start 2P"];
  const COLORES = ["#ffffff", "#16232a", "#0a5cff", "#0b2a6f", "#4cbb17", "#ffd21f", "#f59442", "#d5121e", "#7a1f38", "#0a8f8b"];
  const EFECTOS = {
    "Original": {}, "Vivo": { sat: .35, con: .12 }, "Cálido": { cal: .16, sat: .08 }, "Frío": { cal: -.16 }, "Blanco y negro": { gris: 1, con: .08 }, "Sepia": { sepia: 1 },
    "Antiguo": { sepia: .5, con: -.08, bri: .05, grano: 40 }, "Dramático": { con: .32, sat: -.25, bri: -.04 }, "Suave": { con: -.14, bri: .08, sat: -.1 }, "Pixelado": { pix: 14 }
  };
  const AJUSTES = [["bri", "Brillo", -.5, .5], ["con", "Contraste", -.5, .5], ["sat", "Color", -1, 1], ["cal", "Calidez", -.4, .4], ["blur", "Desenfoque", 0, .6]];
  const COLLAGES = {
    "2 lado a lado": [[0, 0, .5, 1], [.5, 0, .5, 1]], "2 arriba y abajo": [[0, 0, 1, .5], [0, .5, 1, .5]], "3 en fila": [[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]],
    "1 grande y 2": [[0, 0, .62, 1], [.62, 0, .38, .5], [.62, .5, .38, .5]], "4 iguales": [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], "1 arriba y 3": [[0, 0, 1, .6], [0, .6, 1 / 3, .4], [1 / 3, .6, 1 / 3, .4], [2 / 3, .6, 1 / 3, .4]],
    "6 iguales": [0, 1, 2, 3, 4, 5].map(i => [(i % 3) / 3, i < 3 ? 0 : .5, 1 / 3, .5]), "9 iguales": [...Array(9)].map((_, i) => [(i % 3) / 3, Math.floor(i / 3) / 3, 1 / 3, 1 / 3])
  };
  const MARCOS = { "Sin marco": null, "Fino": [.02, .02, .02, .02], "Grueso": [.05, .05, .05, .05], "Cine": [.12, 0, .12, 0], "Foto instantánea": [.05, .05, .17, .05] };
  const PROPS = ["id", "aj", "celda", "radio", "selectable", "evented"];

  // ---------- armado
  const carga = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  async function abre() {
    if (listo) return ajusta(); listo = true;
    mesa.innerHTML = `<p class="nota">Preparando la mesa de diseño…</p>`;
    try { if (!window.fabric) await carga("fabric.min.js"); } catch { listo = false; mesa.innerHTML = `<p class="nota">No se pudo cargar el editor. Revisa tu conexión y vuelve a abrir esta pestaña.</p>`; return; }
    F = window.fabric; F.config.configure({ textureSize: 4096 });
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?" + ["Anton", "Bebas+Neue", "Oswald:wght@400;700", "Playfair+Display:wght@400;700", "Lobster", "Pacifico", "Caveat:wght@400;700", "Rajdhani:wght@500;700", "Montserrat:wght@400;800"].map(x => "family=" + x).join("&") + "&display=swap"; document.head.append(l);
    const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
    mesa.innerHTML = `<div class="ds">
      <div class="ds-h" role="group" aria-label="Herramientas">${[
        ["inicio", "Lienzo", `<rect x="4" y="4" width="16" height="16" rx="2"/>`], ["foto", "Foto", `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 5"/><circle cx="16" cy="9" r="1.4"/>`], ["archivos", "Archivos", `<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4L14.5 7"/>`], ["texto", "Texto", `<path d="M5 6V4h14v2M12 4v16M9 20h6"/>`],
        ["formas", "Formas", `<circle cx="8" cy="8" r="5"/><rect x="11" y="11" width="10" height="10" rx="1"/>`], ["collage", "Collage", `<rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>`],
        ["dibujo", "Dibujar", `<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>`], ["marco", "Marco", `<rect x="3" y="3" width="18" height="18"/><rect x="7" y="7" width="10" height="10"/>`]
      ].map(([k, n, p]) => `<button data-panel="${k}">${ic(p)}<span>${n}</span></button>`).join("")}</div>
      <div class="ds-p" id="dsPanel"></div>
      <div class="ds-c"><div class="ds-b"><button data-a="deshacer" title="Deshacer" aria-label="Deshacer">↶</button><button data-a="rehacer" title="Rehacer" aria-label="Rehacer">↷</button><button data-a="nuevo">Nuevo</button><span id="dsMed"></span><button class="ds-d" data-a="bajar">Descargar</button></div>
        <div class="ds-l" id="dsLienzo"><canvas id="dsCanvas"></canvas></div></div>
      <input type="file" id="dsArchivo" accept="image/*" multiple hidden><input type="file" id="dsAdjunto" accept="image/*,.pdf,.txt" multiple hidden></div>
      <p class="nota" id="dsNota" role="status">Tus fotos y archivos no se suben a internet: todo se hace en tu equipo.</p>`;
    F.InteractiveFabricObject.ownDefaults = { ...F.InteractiveFabricObject.ownDefaults, cornerStyle: "circle", cornerColor: "#ffd21f", cornerStrokeColor: "#2b2200", borderColor: "#c99700", transparentCorners: false, cornerSize: 14, touchCornerSize: 30, borderScaleFactor: 2 };
    c = new F.Canvas("dsCanvas", { backgroundColor: "#ffffff", preserveObjectStacking: true });
    c.on("selection:created", () => muestra()); c.on("selection:updated", () => muestra());
    c.on("selection:cleared", () => { if (!recorte) muestra(); });
    c.on("object:modified", guarda); c.on("text:editing:exited", guarda); c.on("text:changed", () => { const t = $d("#dsTxt"), o = c.getActiveObject(); if (t && o && document.activeElement !== t) t.value = o.text; });
    c.on("path:created", ({ path }) => { path.id = "trazo"; guarda(); });
    c.on("mouse:up", ({ target: t, isClick }) => { if (isClick && t && t.celda && t.type === "rect") { celda = t; $d("#dsArchivo").click(); } });
    new ResizeObserver(ajusta).observe($d("#dsLienzo"));
    adj = await bd("get", null, "archivos").catch(() => null) || [];
    const g = await bd("get").catch(() => null);
    if (g && g.json) { W = g.W; H = g.H; quieto = true; await c.loadFromJSON(g.json).catch(() => {}); quieto = false; }
    ajusta(); muestra(); guarda();
    document.fonts.ready.then(() => { F.cache.clearFontCache(); c.getObjects().forEach(o => { if (o.initDimensions) o.initDimensions(); }); c.requestRenderAll(); });
  }

  function ajusta() {
    if (!c) return; const b = $d("#dsLienzo"), an = b.clientWidth - 24; if (an < 50) return;
    const al = matchMedia("(max-width:860px)").matches ? innerHeight * .5 : Math.max(380, innerHeight - 350);
    z = Math.min(an / W, al / H, 1.2); c.setDimensions({ width: W * z, height: H * z }); c.setZoom(z); c.requestRenderAll();
    $d("#dsMed").textContent = `${W} × ${H}`;
  }

  // ---------- historial y guardado en este equipo
  function bd(que, v, clave = "ultimo") {
    return new Promise((ok, no) => {
      const q = indexedDB.open("espacio360-disenar", 1); q.onupgradeneeded = () => q.result.createObjectStore("d"); q.onerror = no;
      q.onsuccess = () => { try { const s = q.result.transaction("d", "readwrite").objectStore("d"), r = que === "get" ? s.get(clave) : s.put(v, clave); r.onsuccess = () => ok(r.result); r.onerror = no; } catch (x) { no(x); } };
    });
  }
  let espera;
  function guarda() {
    if (quieto || recorte || !c) return;
    const f = { W, H, json: c.toObject(PROPS) }; hist = hist.slice(0, pos + 1); hist.push(f); if (hist.length > 40) hist.shift(); pos = hist.length - 1; botones();
    clearTimeout(espera); espera = setTimeout(() => bd("put", JSON.parse(JSON.stringify(f))).catch(() => {}), 900);
  }
  async function va(n) {
    if (quieto || n < 0 || n >= hist.length) return; pos = n; const f = hist[n]; quieto = true;
    c.discardActiveObject(); W = f.W; H = f.H; await c.loadFromJSON(f.json); quieto = false; ajusta(); muestra(); botones();
  }
  const botones = () => { $d('[data-a="deshacer"]').disabled = pos < 1; $d('[data-a="rehacer"]').disabled = pos >= hist.length - 1; };
  const nota = t => { $d("#dsNota").textContent = t; };

  // ---------- agregar cosas
  const arriba = o => { c.add(o); sobreMarco(); c.setActiveObject(o); c.requestRenderAll(); guarda(); };
  const sobreMarco = () => { const m = c.getObjects().find(o => o.id === "marco"); if (m) c.bringObjectToFront(m); };
  async function lee(file) {
    const u = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = u; await im.decode();
      const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), k2 = document.createElement("canvas"); k2.width = Math.round((im.naturalWidth || 1000) * k); k2.height = Math.round((im.naturalHeight || 1000) * k);
      k2.getContext("2d").drawImage(im, 0, 0, k2.width, k2.height);
      return await F.FabricImage.fromURL(/png|webp|svg|gif/.test(file.type) ? k2.toDataURL("image/png") : k2.toDataURL("image/jpeg", .92));
    } finally { URL.revokeObjectURL(u); }
  }
  // Archivos adjuntos: imágenes, PDF (cada página pasa a ser una imagen) y textos. Quedan guardados solo en este equipo.
  let adj = [], urls = [];
  const esPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name), esTxt = f => f.type === "text/plain" || /\.txt$/i.test(f.name);
  async function paginas(f) {
    if (!window.pdfjsLib) await carga("pdf.min.js");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "pdf.worker.min.js";
    const d = await pdfjsLib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise, l = [], n = Math.min(d.numPages, 20);
    for (let i = 1; i <= n; i++) {
      nota(`Abriendo «${f.name}», página ${i} de ${n}…`);
      const p = await d.getPage(i), v = p.getViewport({ scale: 1 }), w = p.getViewport({ scale: Math.min(4, 1800 / Math.max(v.width, v.height)) }), k = document.createElement("canvas"); k.width = Math.round(w.width); k.height = Math.round(w.height);
      await p.render({ canvasContext: k.getContext("2d"), viewport: w }).promise;
      l.push({ nombre: f.name.replace(/\.pdf$/i, "") + " · pág. " + i, tipo: "image/png", blob: await new Promise(ok => k.toBlob(ok, "image/png")) });
    }
    const t = d.numPages; d.destroy(); return { l, t };
  }
  async function adjunta(l) {
    const mal = []; let avisa = "", n = 0;
    for (const f of l) {
      try {
        if (f.size > 40e6) { mal.push(f.name + " (pesa más de 40 MB)"); continue; }
        let x;
        if (esPdf(f)) { const r = await paginas(f); x = r.l; if (r.t > x.length) avisa = ` De «${f.name}» se abrieron las primeras ${x.length} páginas.`; }
        else if (esTxt(f)) x = [{ nombre: f.name, tipo: "text/plain", texto: (await f.text()).slice(0, 3000) }];
        else if (f.type.startsWith("image/")) { const u = URL.createObjectURL(f); try { const im = new Image(); im.src = u; await im.decode(); } finally { URL.revokeObjectURL(u); } x = [{ nombre: f.name, tipo: f.type, blob: f }]; }
        else { mal.push(f.name); continue; }
        adj.push(...x); n += x.length;
      } catch { mal.push(f.name); }
    }
    const sobran = Math.max(0, adj.length - 60); adj = adj.slice(-60);
    let ok = true; await bd("put", adj, "archivos").catch(() => { ok = false; });
    panel = "archivos"; c.discardActiveObject(); c.requestRenderAll(); muestra();
    nota([n ? "Listo. Toca un archivo para ponerlo en tu diseño." + avisa : "", mal.length ? "No se pudo abrir: " + mal.join(", ") + ". Sirven JPG, PNG, WEBP, GIF, SVG, PDF y TXT." : "", sobran ? "Se guardan los últimos 60 archivos." : "", ok ? "" : "No quedaron guardados para la próxima visita: falta espacio en tu equipo."].filter(Boolean).join(" "));
  }
  function bandeja() {
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    return adj.map((a, i) => { let v = `<span class="ds-tx">${e((a.texto || "").slice(0, 60))}</span>`; if (a.blob) { const u = URL.createObjectURL(a.blob); urls.push(u); v = `<img src="${u}" alt="">`; }
      return `<li><button class="ds-ar" data-a="pone" data-v="${i}" title="Poner en el diseño">${v}<span>${e(a.nombre)}</span></button><button class="ds-x" data-a="quitaArchivo" data-v="${i}" aria-label="Quitar ${e(a.nombre)}" title="Quitar">×</button></li>`; }).join("");
  }
  async function archivos(l) {
    l = [...l]; const otros = l.filter(f => esPdf(f) || esTxt(f)); if (otros.length) await adjunta(otros); if (otros.length === l.length && l.length) return;
    l = l.filter(f => f.type.startsWith("image/")); if (!l.length) return nota("Ese archivo no es una imagen.");
    const vacias = c.getObjects().filter(o => o.celda && o.type === "rect"); if (celda) vacias.sort((a, b) => (b === celda) - (a === celda)); celda = null;
    for (const f of l) {
      let im; try { im = await lee(f); } catch { nota("No se pudo abrir «" + f.name + "». Prueba con JPG o PNG."); continue; }
      const r = vacias.shift();
      if (r) {
        const w = r.width, h = r.height, k = Math.max(w / im.width, h / im.height);
        im.set({ cropX: (im.width - w / k) / 2, cropY: (im.height - h / k) / 2, width: w / k, height: h / k, scaleX: k, scaleY: k, left: r.left, top: r.top, originX: r.originX, originY: r.originY, celda: r.celda });
        const i = c.getObjects().indexOf(r); c.remove(r); c.insertAt(i, im);
      } else { const k = Math.min(W * .9 / im.width, H * .9 / im.height, 1.5); im.scale(k); im.set({ originX: "center", originY: "center", left: W / 2, top: H / 2 }); c.add(im); sobreMarco(); c.setActiveObject(im); }
    }
    c.requestRenderAll(); guarda(); muestra();
  }
  const letra = async f => { try { await Promise.all([document.fonts.load(`400 40px "${f}"`), document.fonts.load(`700 40px "${f}"`)]); } catch {} F.cache.clearFontCache(f); };
  async function texto(t, o = {}) {
    const p = { fontFamily: "Montserrat", fontWeight: "bold", fontSize: Math.round(W * .085), fill: "#16232a", width: W * .8, textAlign: "center", originX: "center", originY: "center", left: W / 2, top: H / 2, ...o };
    await letra(p.fontFamily); return new F.Textbox(t, p);
  }
  function forma(k) {
    const s = Math.min(W, H) * .35, b = { originX: "center", originY: "center", left: W / 2, top: H / 2, fill: "#ffd21f", strokeUniform: true, strokeWidth: 0, stroke: "#16232a" };
    const est = (n, a, i) => [...Array(n * 2)].map((_, j) => { const r = j % 2 ? i : a; return { x: r * Math.sin(j * Math.PI / n), y: -r * Math.cos(j * Math.PI / n) }; });
    return { cuadrado: () => new F.Rect({ ...b, width: s, height: s }), redondeado: () => new F.Rect({ ...b, width: s * 1.5, height: s * .8, rx: s * .14, ry: s * .14 }), circulo: () => new F.Circle({ ...b, radius: s / 2 }), triangulo: () => new F.Triangle({ ...b, width: s, height: s * .88 }),
      estrella: () => new F.Polygon(est(5, s / 2, s * .2), b), destello: () => new F.Polygon(est(14, s / 2, s * .38), b), linea: () => new F.Rect({ ...b, width: s * 1.6, height: Math.max(4, s * .03), fill: "#16232a" }),
      flecha: () => new F.Path("M0 38H130V10L200 60L130 110V82H0Z", { ...b, scaleX: s / 160, scaleY: s / 160 }), globo: () => new F.Path("M20 0H220A20 20 0 0 1 240 20V120A20 20 0 0 1 220 140H110L60 185V140H20A20 20 0 0 1 0 120V20A20 20 0 0 1 20 0Z", { ...b, fill: "#ffffff", strokeWidth: 5, scaleX: s / 200, scaleY: s / 200 }),
      corazon: () => new F.Path("M100 180C20 120 0 80 0 50C0 20 24 0 50 0C72 0 90 12 100 32C110 12 128 0 150 0C176 0 200 20 200 50C200 80 180 120 100 180Z", { ...b, fill: "#d5121e", scaleX: s / 200, scaleY: s / 200 }) }[k]();
  }
  function collage(n) {
    c.getObjects().filter(o => o.celda).forEach(o => c.remove(o)); const g = Math.min(W, H) * .02;
    COLLAGES[n].slice().reverse().forEach(([x, y, w, h], i) => { const X = g / 2 + x * (W - g), Y = g / 2 + y * (H - g); const r = new F.Rect({ originX: "center", originY: "center", left: X + w * (W - g) / 2, top: Y + h * (H - g) / 2, width: w * (W - g) - g, height: h * (H - g) - g, fill: "#f3e3a8", strokeWidth: 0, celda: i + 1, hoverCursor: "pointer" }); c.add(r); c.sendObjectToBack(r); });
    c.discardActiveObject(); c.requestRenderAll(); guarda(); nota("Toca cada espacio para poner una foto, o elige varias a la vez con «Subir fotos».");
  }
  function marco(n, color) {
    const m = MARCOS[n], v = c.getObjects().find(o => o.id === "marco"); if (v) c.remove(v);
    if (m) { const s = Math.min(W, H), [t, r, b, l] = m.map(x => x * s); c.add(new F.Path(`M0 0H${W}V${H}H0ZM${l} ${t}V${H - b}H${W - r}V${t}Z`, { left: W / 2, top: H / 2, originX: "center", originY: "center", fill: color, strokeWidth: 0, id: "marco", selectable: false, evented: false })); }
    c.requestRenderAll(); guarda();
  }
  function filtra(o) {
    const a = o.aj || {}, X = F.filters, l = [];
    if (a.gris) l.push(new X.Grayscale()); if (a.sepia) { if (a.sepia >= 1) l.push(new X.Sepia()); else l.push(new X.Saturation({ saturation: -.45 }), new X.BlendColor({ color: "#c98b45", mode: "tint", alpha: .22 })); }
    if (a.bri) l.push(new X.Brightness({ brightness: a.bri })); if (a.con) l.push(new X.Contrast({ contrast: a.con })); if (a.sat) l.push(new X.Saturation({ saturation: a.sat }));
    if (a.cal) l.push(new X.ColorMatrix({ matrix: [1 + a.cal * .6, 0, 0, 0, a.cal * .12, 0, 1 + a.cal * .1, 0, 0, 0, 0, 0, 1 - a.cal * .9, 0, -a.cal * .1, 0, 0, 0, 1, 0] }));
    if (a.blur) l.push(new X.Blur({ blur: a.blur })); if (a.grano) l.push(new X.Noise({ noise: a.grano })); if (a.pix) l.push(new X.Pixelate({ blocksize: a.pix }));
    o.filters = l; o.applyFilters(); c.requestRenderAll();
  }

  // ---------- recorte
  function recorta(o) {
    recorte = { o, sel: [] }; c.getObjects().forEach(x => { recorte.sel.push([x, x.selectable, x.evented]); x.set({ selectable: false, evented: false }); });
    const p = o.getCenterPoint(), r = new F.Rect({ left: p.x, top: p.y, originX: "center", originY: "center", angle: o.angle, width: o.getScaledWidth() * .84, height: o.getScaledHeight() * .84, fill: "rgba(255,210,31,.18)", stroke: "#ffd21f", strokeWidth: 3 / z, strokeUniform: true, strokeDashArray: [12 / z, 8 / z], lockRotation: true });
    r.setControlVisible("mtr", false); recorte.r = r; c.add(r); c.setActiveObject(r); c.requestRenderAll(); muestra();
  }
  function finRecorte(si) {
    const { o, r, sel } = recorte;
    if (si) {
      const p = r.getCenterPoint().transform(F.util.invertTransform(o.calcTransformMatrix())), w = r.width * r.scaleX / o.scaleX, h = r.height * r.scaleY / o.scaleY;
      const x1 = Math.max(0, o.width / 2 + p.x - w / 2), y1 = Math.max(0, o.height / 2 + p.y - h / 2), x2 = Math.min(o.width, o.width / 2 + p.x + w / 2), y2 = Math.min(o.height, o.height / 2 + p.y + h / 2);
      if (x2 - x1 > 8 && y2 - y1 > 8) {
        const cen = new F.Point((x1 + x2) / 2 - o.width / 2, (y1 + y2) / 2 - o.height / 2).transform(o.calcTransformMatrix());
        o.set({ cropX: o.cropX + x1, cropY: o.cropY + y1, width: x2 - x1, height: y2 - y1 }); o.setPositionByOrigin(cen, "center", "center"); o.setCoords();
      }
    }
    sel.forEach(([x, a, b]) => x.set({ selectable: a, evented: b })); recorte = null; c.remove(r); c.setActiveObject(o); c.requestRenderAll(); if (si) guarda(); muestra();
  }

  // ---------- diseños listos
  async function listoPara(k) {
    quieto = true; c.discardActiveObject(); c.remove(...c.getObjects());
    const R = (l, t, w, h, fill, x = {}) => new F.Rect({ left: l + w / 2, top: t + h / 2, originX: "center", originY: "center", width: w, height: h, fill, strokeWidth: 0, ...x });
    if (k === "noticia") { [W, H] = [1080, 1080]; c.backgroundColor = "#ffffff"; c.add(R(20, 20, 1040, 600, "#f3e3a8", { celda: 1, hoverCursor: "pointer" }), R(0, 640, 1080, 440, "#0b2a6f"), await texto("ACTUALIDAD", { fontSize: 34, fill: "#ffd21f", width: 900, textAlign: "left", top: 705, left: 520 }), await texto("Escribe aquí el titular de tu noticia", { fontSize: 72, fill: "#ffffff", width: 920, textAlign: "left", top: 850, left: 530 }), await texto("espacio360cl.github.io", { fontSize: 28, fontWeight: "normal", fill: "#ffffff", width: 920, textAlign: "left", top: 1030, left: 530 })); }
    if (k === "frase") { [W, H] = [1080, 1080]; c.backgroundColor = "#ffd21f"; c.add(await texto("“", { fontFamily: "Playfair Display", fontSize: 320, fill: "#7d5f00", top: 250 }), await texto("Escribe aquí una frase que valga la pena compartir", { fontFamily: "Playfair Display", fontSize: 78, fill: "#2b2200", width: 860, top: 550 }), R(480, 790, 120, 8, "#2b2200"), await texto("Nombre del autor", { fontSize: 36, fill: "#2b2200", top: 860 })); }
    if (k === "podcast") { [W, H] = [1280, 720]; c.backgroundColor = "#101b22"; c.add(R(700, 0, 580, 720, "#f3e3a8", { celda: 1, hoverCursor: "pointer" }), R(0, 0, 18, 720, "#4cbb17"), await texto("MODO AVIÓN", { fontSize: 38, fill: "#4cbb17", width: 580, textAlign: "left", left: 360, top: 170 }), await texto("Título del episodio", { fontSize: 88, fill: "#ffffff", width: 590, textAlign: "left", left: 365, top: 350 }), await texto("Con Nombre del invitado", { fontSize: 34, fontWeight: "normal", fill: "#ffffff", width: 590, textAlign: "left", left: 365, top: 570 })); }
    if (k === "afiche") { [W, H] = [1240, 1754]; c.backgroundColor = "#fff3f3"; c.add(R(0, 0, 1240, 900, "#f3e3a8", { celda: 1, hoverCursor: "pointer" }), await texto("NOMBRE DEL EVENTO", { fontFamily: "Anton", fontWeight: "normal", fontSize: 150, fill: "#a30d18", width: 1100, top: 1130 }), await texto("Sábado 10 de enero · 19:00 horas", { fontSize: 52, fill: "#430a0e", width: 1100, top: 1390 }), await texto("Lugar y ciudad", { fontSize: 44, fontWeight: "normal", fill: "#430a0e", width: 1100, top: 1480 }), R(120, 1590, 1000, 90, "#d5121e", { rx: 45, ry: 45 }), await texto("Entrada liberada", { fontSize: 42, fill: "#ffffff", width: 900, top: 1635 })); }
    quieto = false; ajusta(); guarda(); muestra(); nota("Toca los textos dos veces para cambiarlos, y el espacio amarillo para poner tu foto.");
  }

  // ---------- panel
  const colores = (k, v) => `<div class="ds-k">${COLORES.map(x => `<button data-color="${k}" data-v="${x}" style="background:${x}" aria-label="Color ${x}"${x === v ? ' aria-pressed="true"' : ""}></button>`).join("")}<input type="color" data-color="${k}" value="${/^#[0-9a-f]{6}$/i.test(v) ? v : "#ffd21f"}" aria-label="Elegir otro color"></div>`;
  const B = (a, t, v = "") => `<button class="ds-o" data-a="${a}" data-v="${e(v)}">${t}</button>`;
  const desliza = (k, n, a, b, v, p = .01) => `<label class="ds-s"><span>${n}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step="${p}" value="${v}"></label>`;
  function muestra() {
    const o = c.getActiveObject(), P = $d("#dsPanel"); c.isDrawingMode = panel === "dibujo" && !o && !recorte;
    if (c.isDrawingMode) { c.freeDrawingBrush = new F.PencilBrush(c); c.freeDrawingBrush.color = trazo.color; c.freeDrawingBrush.width = trazo.ancho; c.freeDrawingBrush.decimate = 3; }
    sec.querySelectorAll("[data-panel]").forEach(b => b.setAttribute("aria-pressed", !o && b.dataset.panel === panel));
    if (recorte) { P.innerHTML = `<h3>Recortar</h3><p>Mueve y estira el cuadro amarillo hasta dejar solo lo que quieres.</p><div class="ds-g">${B("recortaSi", "Recortar")}${B("recortaNo", "Cancelar")}</div>`; return; }
    if (o) {
      const t = o.type, una = !!(o.type !== "activeselection"); let h = `<div class="ds-t"><h3>${{ image: "Foto", textbox: "Texto", activeselection: "Varios elementos" }[t] || (o.celda ? "Espacio para foto" : "Forma")}</h3>${B("suelta", "Listo")}</div>`;
      if (t === "image") { const a = o.aj || {}; h += `<h4>Efectos</h4><div class="ds-g">${Object.keys(EFECTOS).map(k => B("efecto", k, k)).join("")}</div><h4>Ajustes</h4>${AJUSTES.map(([k, n, x, y]) => desliza(k, n, x, y, a[k] || 0)).join("")}<div class="ds-g">${B("recorta", "Recortar")}${B("espejo", "Espejo")}${B("gira", "Girar 90°")}${B("llena", "Llenar el lienzo")}</div><h4>Esquinas</h4>${desliza("radio", "Redondear", 0, .5, o.radio || 0)}`; }
      if (t === "textbox") h += `<label class="ds-e">Texto<textarea id="dsTxt" rows="3">${e(o.text)}</textarea></label><label class="ds-e">Tipo de letra<select data-c="letra">${LETRAS.map(f => `<option${f === o.fontFamily ? " selected" : ""} style="font-family:'${f}'">${f}</option>`).join("")}</select></label>${desliza("tam", "Tamaño", 12, Math.round(W * .4), o.fontSize, 1)}<div class="ds-g">${B("negrita", "<b>Negrita</b>")}${B("cursiva", "<i>Cursiva</i>")}${B("alinea", "Izquierda", "left")}${B("alinea", "Centro", "center")}${B("alinea", "Derecha", "right")}</div><h4>Color</h4>${colores("fill", o.fill)}<h4>Borde de la letra</h4>${desliza("borde", "Grosor", 0, 20, o.strokeWidth && o.stroke ? o.strokeWidth : 0, .5)}${colores("stroke", o.stroke)}<div class="ds-g">${B("sombra", o.shadow ? "Quitar sombra" : "Poner sombra")}</div>`;
      if (una && t !== "image" && t !== "textbox") h += (o.celda ? `<div class="ds-g">${B("subir", "Subir foto aquí")}</div>` : "") + (o.id === "trazo" ? `<h4>Color</h4>${colores("stroke", o.stroke)}` : `<h4>Color</h4>${colores("fill", o.fill)}<h4>Borde</h4>${desliza("borde", "Grosor", 0, 60, o.strokeWidth || 0, 1)}${colores("stroke", o.stroke)}<div class="ds-g">${B("sombra", o.shadow ? "Quitar sombra" : "Poner sombra")}</div>`);
      h += `${una ? `<h4>Transparencia</h4>${desliza("opacity", "Visible", .05, 1, o.opacity)}` : ""}<div class="ds-g">${B("frente", "Traer al frente")}${B("fondo", "Enviar atrás")}${B("centra", "Centrar")}${B("copia", "Duplicar")}${B("borra", "Eliminar")}</div>`;
      P.innerHTML = h; return;
    }
    P.innerHTML = {
      inicio: () => `<h3>Lienzo</h3><h4>Diseños listos para cambiar</h4><div class="ds-g">${B("plantilla", "Noticia", "noticia")}${B("plantilla", "Frase", "frase")}${B("plantilla", "Podcast", "podcast")}${B("plantilla", "Afiche", "afiche")}</div><h4>Tamaño</h4><label class="ds-e">Elige un formato<select data-c="tam"><option value="">A mi medida</option>${TAM.map(([n, w, h], i) => `<option value="${i}"${w === W && h === H ? " selected" : ""}>${n}</option>`).join("")}</select></label><div class="ds-m"><label>Ancho<input type="number" id="dsW" min="100" max="4000" value="${W}"></label><label>Alto<input type="number" id="dsH" min="100" max="4000" value="${H}"></label></div><h4>Color de fondo</h4>${colores("lienzo", c.backgroundColor)}`,
      foto: () => `<h3>Foto</h3><p>Sube una o varias desde tu equipo. También puedes arrastrarlas al lienzo o pegarlas.</p><div class="ds-g">${B("subir", "Subir fotos")}</div><p>Después toca la foto para ponerle efectos, ajustar la luz o recortarla.</p>`,
      archivos: () => `<h3>Archivos</h3><p>Adjunta fotos, imágenes, PDF o textos. Quedan aquí a mano para usarlos cuando quieras.</p><button class="ds-sube" data-a="adjuntar"><b>Adjuntar archivos</b><span>JPG, PNG, WEBP, GIF, SVG, PDF o TXT</span></button>${adj.length ? `<h4>Tus archivos (${adj.length})</h4><p>Toca uno para ponerlo en el diseño.</p><ul class="ds-as">${bandeja()}</ul>` : ""}`,
      texto: () => `<h3>Texto</h3><div class="ds-g">${B("texto", "Título", "t")}${B("texto", "Subtítulo", "s")}${B("texto", "Texto corrido", "c")}</div><p>Toca dos veces un texto para escribir sobre él.</p>`,
      formas: () => `<h3>Formas</h3><div class="ds-g">${[["cuadrado", "Cuadrado"], ["redondeado", "Rectángulo suave"], ["circulo", "Círculo"], ["triangulo", "Triángulo"], ["estrella", "Estrella"], ["destello", "Destello"], ["flecha", "Flecha"], ["linea", "Línea"], ["globo", "Globo de diálogo"], ["corazon", "Corazón"]].map(([k, n]) => B("forma", n, k)).join("")}</div><h4>De Espacio 360</h4><div class="ds-g">${B("logo", "Ojo azul", "#0a5cff")}${B("logo", "Ojo verde", "#4cbb17")}</div>`,
      collage: () => `<h3>Collage</h3><p>Elige cómo repartir las fotos.</p><div class="ds-cg">${Object.entries(COLLAGES).map(([n, l]) => `<button data-a="collage" data-v="${n}" title="${n}" aria-label="${n}"><svg viewBox="0 0 60 60" aria-hidden="true">${l.map(([x, y, w, h]) => `<rect x="${x * 58 + 2}" y="${y * 58 + 2}" width="${w * 58 - 2}" height="${h * 58 - 2}"/>`).join("")}</svg></button>`).join("")}</div><div class="ds-g">${B("subir", "Subir fotos")}</div>`,
      dibujo: () => `<h3>Dibujar</h3><p>Dibuja sobre el lienzo con el ratón o el dedo.</p>${desliza("trazo", "Grosor", 1, 80, trazo.ancho, 1)}<h4>Color</h4>${colores("trazo", trazo.color)}`,
      marco: () => { const m = c.getObjects().find(x => x.id === "marco"); return `<h3>Marco</h3><div class="ds-g">${Object.keys(MARCOS).map(k => B("marco", k, k)).join("")}</div>${m ? `<h4>Color</h4>${colores("marco", m.fill)}` : ""}`; }
    }[panel]();
  }
  function redondea(o) { const r = (o.radio || 0) * Math.min(o.width, o.height); o.clipPath = r ? new F.Rect({ width: o.width, height: o.height, rx: r, ry: r, originX: "center", originY: "center", left: 0, top: 0, strokeWidth: 0 }) : undefined; o.dirty = true; }
  function pinta(k, v) {
    const o = c.getActiveObject();
    if (k === "lienzo") c.backgroundColor = v; else if (k === "trazo") { trazo.color = v; if (c.freeDrawingBrush) c.freeDrawingBrush.color = v; } else if (k === "marco") { const m = c.getObjects().find(x => x.id === "marco"); if (m) m.set("fill", v); }
    else if (o) { o.set(k, v); if (k === "stroke" && !o.strokeWidth) o.set("strokeWidth", o.type === "textbox" ? 3 : 8); }
    c.requestRenderAll();
  }
  function nuevoTam(w, h) {
    w = Math.max(100, Math.min(4000, Math.round(w) || W)); h = Math.max(100, Math.min(4000, Math.round(h) || H)); const dx = (w - W) / 2, dy = (h - H) / 2; W = w; H = h;
    c.getObjects().forEach(o => { if (o.id === "marco") c.remove(o); else { o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords(); } }); ajusta(); guarda(); muestra();
  }

  const ACC = {
    deshacer: () => va(pos - 1), rehacer: () => va(pos + 1), suelta: () => { c.discardActiveObject(); c.requestRenderAll(); },
    nuevo: b => { if (b.dataset.seguro) { delete b.dataset.seguro; b.textContent = "Nuevo"; c.discardActiveObject(); c.remove(...c.getObjects()); c.backgroundColor = "#ffffff"; c.requestRenderAll(); guarda(); panel = "inicio"; muestra(); } else { b.dataset.seguro = 1; b.textContent = "¿Borrar todo?"; setTimeout(() => { delete b.dataset.seguro; b.textContent = "Nuevo"; }, 3500); } },
    bajar: () => { panel = "bajar"; c.discardActiveObject(); c.isDrawingMode = false; c.requestRenderAll(); $d("#dsPanel").innerHTML = `<h3>Descargar</h3><p>JPG pesa menos y sirve para fotos. PNG tiene la mejor calidad para textos y logos.</p><div class="ds-g">${B("guardar", "Descargar JPG", "jpeg")}${B("guardar", "Descargar PNG", "png")}</div>`; $d("#dsPanel").scrollIntoView({ block: "nearest" }); panel = "inicio"; },
    guardar: async (b, v) => {
      const vacias = c.getObjects().filter(o => o.celda && o.type === "rect"); vacias.forEach(o => o.visible = false);
      const k = document.createElement("canvas"); k.width = W; k.height = H; const x = k.getContext("2d"); if (v === "jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); }
      x.drawImage(c.toCanvasElement(1 / z), 0, 0, W, H); vacias.forEach(o => o.visible = true); c.requestRenderAll();
      k.toBlob(bl => { const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = `diseno-espacio360.${v === "png" ? "png" : "jpg"}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); nota(`Listo: se descargó tu diseño de ${W} × ${H}.` + (vacias.length ? " Los espacios sin foto quedaron en blanco." : "")); }, "image/" + v, .93);
    },
    plantilla: (b, v) => listoPara(v), subir: () => { const o = c.getActiveObject(); celda = o && o.celda && o.type === "rect" ? o : null; $d("#dsArchivo").click(); },
    adjuntar: () => $d("#dsAdjunto").click(),
    pone: async (b, v) => { const a = adj[v]; if (!a) return; celda = null; if (a.blob) await archivos([new File([a.blob], a.nombre, { type: a.tipo })]); else arriba(await texto(a.texto, { fontSize: Math.round(W * .034), fontWeight: "normal", fontFamily: "Archivo", textAlign: "left" })); nota("Listo, ya está en tu diseño. Para poner otro, vuelve a «Archivos»."); },
    quitaArchivo: async (b, v) => { adj.splice(v, 1); await bd("put", adj, "archivos").catch(() => {}); muestra(); nota("Archivo quitado de la lista. Lo que ya pusiste en el diseño sigue ahí."); },
    texto: async (b, v) => arriba(await texto({ t: "Tu título", s: "Un subtítulo", c: "Escribe aquí tu texto." }[v], { t: {}, s: { fontSize: Math.round(W * .05) }, c: { fontSize: Math.round(W * .034), fontWeight: "normal", fontFamily: "Archivo" } }[v])),
    forma: (b, v) => arriba(forma(v)), collage: (b, v) => { collage(v); }, marco: (b, v) => { const m = c.getObjects().find(x => x.id === "marco"); marco(v, m ? m.fill : "#ffffff"); if (v !== "Sin marco" && !m && c.backgroundColor === "#ffffff") pinta("marco", "#16232a"); guarda(); muestra(); },
    logo: async (b, v) => { try { const t = (await (await fetch("marca/ojo.svg")).text()).replace(/#0a5cff|#4cbb17/gi, v); const im = await F.FabricImage.fromURL("data:image/svg+xml;charset=utf-8," + encodeURIComponent(t.replace("<svg ", '<svg width="952" height="536" '))); im.scale(W * .35 / im.width); im.set({ originX: "center", originY: "center", left: W / 2, top: H / 2 }); arriba(im); } catch { nota("No se pudo cargar el logo."); } },
    efecto: (b, v) => { const o = c.getActiveObject(); o.aj = { ...EFECTOS[v] }; filtra(o); guarda(); muestra(); }, recorta: () => recorta(c.getActiveObject()), recortaSi: () => finRecorte(true), recortaNo: () => finRecorte(false),
    espejo: () => { const o = c.getActiveObject(); o.set("flipX", !o.flipX); }, gira: () => { const o = c.getActiveObject(); o.rotate((o.angle + 90) % 360); o.setCoords(); },
    llena: () => { const o = c.getActiveObject(); o.set({ angle: 0 }); const k = Math.max(W / o.width, H / o.height); o.scale(k); o.setPositionByOrigin(new F.Point(W / 2, H / 2), "center", "center"); o.setCoords(); c.sendObjectToBack(o); },
    negrita: () => { const o = c.getActiveObject(); o.set("fontWeight", o.fontWeight === "bold" ? "normal" : "bold"); }, cursiva: () => { const o = c.getActiveObject(); o.set("fontStyle", o.fontStyle === "italic" ? "normal" : "italic"); }, alinea: (b, v) => c.getActiveObject().set("textAlign", v),
    sombra: () => { const o = c.getActiveObject(), k = W / 1080; o.set("shadow", o.shadow ? null : new F.Shadow({ color: "rgba(0,0,0,.45)", blur: 18 * k, offsetX: 6 * k, offsetY: 8 * k })); muestra(); },
    frente: () => { c.getActiveObjects().forEach(o => c.bringObjectToFront(o)); sobreMarco(); }, fondo: () => c.getActiveObjects().forEach(o => c.sendObjectToBack(o)), centra: () => { const o = c.getActiveObject(); o.setPositionByOrigin(new F.Point(W / 2, H / 2), "center", "center"); o.setCoords(); },
    copia: async () => { const o = await c.getActiveObject().clone(PROPS); o.celda = undefined; o.set({ left: o.left + W * .04, top: o.top + W * .04 }); if (o.type === "activeselection") { c.discardActiveObject(); o.canvas = c; o.forEachObject(x => c.add(x)); o.setCoords(); } else c.add(o); sobreMarco(); c.setActiveObject(o); },
    borra: () => { const l = c.getActiveObjects(); c.discardActiveObject(); c.remove(...l); }
  };
  const PROPIAS = new Set(["deshacer", "rehacer", "suelta", "nuevo", "bajar", "guardar", "plantilla", "subir", "adjuntar", "pone", "quitaArchivo", "texto", "forma", "collage", "marco", "logo", "efecto", "recorta", "recortaSi", "recortaNo"]);
  async function haz(a, b, v) { if (quieto) return; if (recorte && !a.startsWith("recorta")) finRecorte(false); await ACC[a](b, v); if (!PROPIAS.has(a)) { c.requestRenderAll(); guarda(); } }

  mesa.addEventListener("click", ev => {
    if (!c) return; const p = ev.target.closest("[data-panel]"), b = ev.target.closest("[data-a]"), k = ev.target.closest("button[data-color]");
    if (p) { if (recorte) finRecorte(false); panel = p.dataset.panel; c.discardActiveObject(); c.requestRenderAll(); muestra(); }
    else if (b) haz(b.dataset.a, b, b.dataset.v); else if (k) { pinta(k.dataset.color, k.dataset.v); if (k.dataset.color !== "trazo") guarda(); k.parentElement.querySelectorAll("button").forEach(x => x.toggleAttribute("aria-pressed", x === k) || x === k && x.setAttribute("aria-pressed", "true")); }
  });
  mesa.addEventListener("input", ev => {
    if (!c) return; const t = ev.target, o = c.getActiveObject();
    if (t.id === "dsTxt" && o) { o.set("text", t.value); c.requestRenderAll(); }
    if (t.type === "color") pinta(t.dataset.color, t.value);
    const k = t.dataset.r, v = +t.value; if (!k) return;
    if (k === "trazo") { trazo.ancho = v; c.freeDrawingBrush.width = v; } else if (!o) return; else if (k === "tam") o.set("fontSize", v); else if (k === "opacity") o.set("opacity", v); else if (k === "borde") o.set({ strokeWidth: v, stroke: v ? o.stroke || "#ffffff" : o.stroke, paintFirst: o.type === "textbox" ? "stroke" : "fill", strokeLineJoin: "round" });
    else if (k === "radio") { o.radio = v; redondea(o); } else { o.aj = { ...(o.aj || {}), [k]: v }; filtra(o); }
    c.requestRenderAll();
  });
  mesa.addEventListener("change", async ev => {
    if (!c) return; const t = ev.target;
    if (t.id === "dsArchivo") { const l = [...t.files]; t.value = ""; if (l.length) await archivos(l); return; }
    if (t.id === "dsAdjunto") { const l = [...t.files]; t.value = ""; if (l.length) await adjunta(l); return; }
    if (t.id === "dsW" || t.id === "dsH") return nuevoTam(+$d("#dsW").value, +$d("#dsH").value);
    if (t.dataset.c === "tam") { if (t.value) nuevoTam(TAM[t.value][1], TAM[t.value][2]); return; }
    if (t.dataset.c === "letra") { const o = c.getActiveObject(); await letra(t.value); o.set("fontFamily", t.value); o.initDimensions(); c.requestRenderAll(); }
    if (t.dataset.r !== "trazo" && t.dataset.color !== "trazo") guarda();
  });
  mesa.addEventListener("dragover", ev => { if (c && [...ev.dataTransfer.types].includes("Files")) ev.preventDefault(); });
  mesa.addEventListener("drop", ev => { if (c && ev.dataTransfer.files.length) { ev.preventDefault(); (ev.target.closest("#dsPanel") && panel === "archivos" ? adjunta : archivos)([...ev.dataTransfer.files]); } });
  addEventListener("paste", ev => { if (!c || !sec.classList.contains("activa") || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; const l = [...ev.clipboardData.files]; if (l.length) { ev.preventDefault(); archivos(l); } });
  addEventListener("keydown", ev => {
    if (!c || !sec.classList.contains("activa") || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; const o = c.getActiveObject(), m = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
    if (m && k === "z") { ev.preventDefault(); haz(ev.shiftKey ? "rehacer" : "deshacer"); } else if (m && k === "y") { ev.preventDefault(); haz("rehacer"); } else if (!o || o.isEditing) return;
    else if (k === "delete" || k === "backspace") { ev.preventDefault(); if (recorte) finRecorte(false); else haz("borra"); } else if (m && k === "d") { ev.preventDefault(); haz("copia"); } else if (k === "escape") { if (recorte) finRecorte(false); else haz("suelta"); }
    else if (k.startsWith("arrow") && !recorte && !document.activeElement.closest(".ds-h,.ds-p,.ds-b,nav")) { ev.preventDefault(); const d = ev.shiftKey ? 20 : 4; o.set({ left: o.left + (k === "arrowleft" ? -d : k === "arrowright" ? d : 0), top: o.top + (k === "arrowup" ? -d : k === "arrowdown" ? d : 0) }); o.setCoords(); c.requestRenderAll(); clearTimeout(haz.t); haz.t = setTimeout(guarda, 500); }
  });
  addEventListener("vista", ev => { if (ev.detail === "disenar") abre(); });
  if (sec.classList.contains("activa")) abre();
}
