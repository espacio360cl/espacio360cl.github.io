// =====================================================================
//  MODO DIURNO / MODO OSCURO — el selector de la barra superior.
//  Va en el <head> para que la página aparezca de inmediato en el modo
//  correcto. Recuerda lo que eligió cada lector en su navegador; si no ha
//  elegido, sigue la configuración de su computador o teléfono.
//  Los colores de cada modo están en index.html y pagina.css: light-dark(diurno, oscuro).
// =====================================================================
(() => {
  const raiz = document.documentElement, CLAVE = "espacio360-modo", sistema = matchMedia("(prefers-color-scheme: dark)");
  const guardado = () => { try { const m = localStorage.getItem(CLAVE); return m === "light" || m === "dark" ? m : ""; } catch { return ""; } };
  let elegido = guardado();
  const pintar = () => {
    raiz.dataset.theme = elegido || (sistema.matches ? "dark" : "light");
    document.querySelectorAll("#luz button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.luz === raiz.dataset.theme)));
  };
  pintar();
  document.addEventListener("DOMContentLoaded", pintar);
  sistema.addEventListener("change", pintar);
  addEventListener("storage", e => { if (e.key === CLAVE) { elegido = guardado(); pintar(); } });
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#luz button"); if (!b) return;
    elegido = b.dataset.luz;
    try { localStorage.setItem(CLAVE, elegido); } catch { /* sin permiso para guardar: vale hasta cerrar la página */ }
    pintar();
    // En el teléfono se ve solo el botón del otro modo: el foco pasa a él
    if (!b.offsetWidth) document.querySelector(`#luz button:not([data-luz="${elegido}"])`).focus();
  });
})();
