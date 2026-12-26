// Espacio 360 como app instalable (manifest.json y sw.js)
{
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  const b = document.getElementById("instalar"), n = document.getElementById("instalarNota");
  const puesta = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let pedido = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedido = e; if (b) b.hidden = false; });
  addEventListener("appinstalled", () => { pedido = null; if (b) b.hidden = true; });
  if (b && ios && !puesta) b.hidden = false;
  if (b) b.addEventListener("click", async () => {
    if (pedido) { pedido.prompt(); await pedido.userChoice; pedido = null; b.hidden = true; }
    else { n.textContent = "En iPhone o iPad: toca el botón Compartir del navegador y elige «Agregar a inicio»."; n.hidden = false; }
  });
}
