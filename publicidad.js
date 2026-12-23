// Muestra los avisos de config.js en los espacios marcados con data-anuncio.
// Si no hay avisos, el espacio no se ve. Todo aviso lleva la palabra «Publicidad».
{
  const P = (window.SITIO || {}).publicidad || {};
  const e = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ok = u => /^https:\/\//.test(String(u || ""));
  const L = (P.bloques || []).filter(b => b && b.titulo && ok(b.url));
  const usados = new Set();
  window.ANUNCIOS = () => document.querySelectorAll("[data-anuncio]").forEach(c => {
    const tema = c.dataset.anuncio || "", libres = L.filter(b => !usados.has(b)), afines = libres.filter(b => tema && (b.temas || []).includes(tema));
    const de = afines.length ? afines : libres; if (!de.length || c.childElementCount) { c.hidden = !c.childElementCount; return; }
    const b = de[Math.floor(Math.random() * de.length)]; usados.add(b);
    c.hidden = false; c.className = "anuncio";
    c.innerHTML = `<a href="${e(b.url)}" target="_blank" rel="noopener sponsored">${ok(b.imagen) ? `<img src="${e(b.imagen)}" alt="" loading="lazy">` : ""}<span><small>Publicidad${b.marca ? " · " + e(b.marca) : ""}</small><b>${e(b.titulo)}</b>${b.texto ? `<em>${e(b.texto)}</em>` : ""}</span></a>`;
  });
  window.ANUNCIOS();
  if (/^ca-pub-\d+$/.test(P.adsense || "")) { const s = document.createElement("script"); s.async = true; s.crossOrigin = "anonymous"; s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + P.adsense; document.head.append(s); }
}
