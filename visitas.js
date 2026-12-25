// =====================================================================
//  CONTADOR DE VISITAS — usa GoatCounter (gratuito, sin cookies).
//  Se enciende solo cuando config.js tiene el código en «contador».
//  Las cifras se ven en https://CÓDIGO.goatcounter.com
//  Para no contar tus propias visitas en un navegador, abre ahí una vez:
//  https://espacio360cl.github.io/#toggle-goatcounter
// =====================================================================
(() => {
  const codigo = String((window.SITIO || {}).contador || "").trim();
  if (!/^[a-z0-9-]+$/i.test(codigo) || self.claude || /claude/i.test(location.hostname)) return;
  const s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = `https://${codigo}.goatcounter.com/count`;
  document.head.append(s);
  // Los artículos que se abren en la portada no cambian de dirección: se cuentan aparte
  window.contarVisita = (path, title) => { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title }); };
})();
