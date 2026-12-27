// Ventanas de la portada. En el inicio todas las secciones van una debajo de otra;
// al tocar una pestaña, o el título grande de una sección, esa sección se abre sola y entra de lado.
{
  const enlaces = [...document.querySelectorAll("header nav a[href^='#']")];
  const orden = ["inicio", ...enlaces.map(a => a.hash.slice(1))];
  const secs = [...document.querySelectorAll("section[id]")].filter(s => orden.includes(s.id));
  const titulo = document.title, nombre = {};
  let actual = "inicio", altura = 0;
  for (const a of enlaces) nombre[a.hash.slice(1)] = a.textContent.trim();

  for (const s of secs) {
    if (s.id === "inicio") continue;
    const h = s.querySelector("h2"), caja = s.querySelector(".wrap") || s;
    if (h && !h.querySelector("a")) {
      const a = document.createElement("a");
      a.className = "abre"; a.href = "#" + s.id; a.append(...h.childNodes); h.append(a);
    }
    const v = document.createElement("a");
    v.className = "volver"; v.href = "#inicio"; v.dataset.volver = ""; v.textContent = "‹ Volver al inicio";
    const fila = document.createElement("div"); fila.className = "wrap"; fila.append(v); s.insertBefore(fila, caja);
  }

  // destino: id de una sección o de algo que está dentro de ella (por ejemplo, los indicadores)
  function mostrar(destino, y) {
    const el = destino && document.getElementById(destino), s = el && el.closest("section[id]");
    const id = s && orden.includes(s.id) && !s.hidden ? s.id : "inicio";
    if (actual === "inicio" && id !== "inicio") altura = scrollY;
    const cambia = id !== actual, lado = orden.indexOf(id) >= orden.indexOf(actual) ? "60vw" : "-60vw", casa = id === "inicio";
    actual = id;
    document.body.classList.toggle("vista", !casa);
    for (const x of secs) {
      x.classList.toggle("activa", !casa && x === s);
      x.classList.toggle("fuera", !casa && x !== s);
      x.classList.remove("entra");
      if (cambia && !(casa && x.hidden) && (casa || x === s)) {
        x.style.setProperty("--lado", lado); void x.offsetWidth; x.classList.add("entra");
        x.addEventListener("animationend", () => x.classList.remove("entra"), { once: true });
      }
    }
    // Lo que no es una pestaña (por ejemplo, el pedido de apoyo) solo se ve en el inicio
    for (const a of enlaces) {
      const si = !casa && a.hash === "#" + id;
      if (si) { a.setAttribute("aria-current", "page"); const n = a.parentElement; n.scrollLeft = a.offsetLeft - n.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; }
      else a.removeAttribute("aria-current");
    }
    dispatchEvent(new CustomEvent("vista", { detail: id }));
    document.title = casa ? titulo : `${nombre[id]} · Espacio 360`;
    if (casa) scrollTo({ top: y || 0, behavior: "instant" });
    else if (el !== s) el.scrollIntoView({ behavior: "instant" });
    else scrollTo({ top: 0, behavior: "instant" });
  }

  window.abrirVista = id => { if (location.hash !== "#" + id) history.pushState(null, "", "#" + id); mostrar(id); };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href^='#']");
    if (!a || a.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.hash.length < 2) return;
    const d = document.getElementById(a.hash.slice(1));
    if (!d || !d.closest("section[id]")) return;
    e.preventDefault();
    if ("volver" in a.dataset) { const y = altura; history.pushState(null, "", "#inicio"); mostrar("inicio", y); }
    else window.abrirVista(a.hash.slice(1));
  });
  addEventListener("popstate", () => mostrar(location.hash.slice(1), altura));
  if (location.hash.length > 1 && location.hash !== "#inicio") mostrar(location.hash.slice(1));
}
