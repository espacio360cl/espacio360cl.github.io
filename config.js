// =====================================================================
//  CONFIGURACIÓN DEL SITIO — edita solo este archivo para cambiar
//  el nombre, el autor, las noticias y el enlace de la app.
//  La música de la radio está en radio.js.
// =====================================================================

window.SITIO = {
  nombre: "Espacio 360",
  lema: "Una mirada en 360 grados: del Maule al mundo",
  autor: "José San Martín Bustos",
  autorDescripcion:
    "Administrador público en formación, mención Ciencia Política (Universidad de Concepción). " +
    "Escribe sobre política y economía internacional, desarrollo territorial y la Región del Maule.",
  correo: "", // ej.: "tucorreo@gmail.com" (queda vacío si no quieres mostrarlo)

  // Enlace de la app de idiomas hecha en Base44 (pégalo cuando la publiques).
  appIdiomas: "",

  // Titulares: true = el robot publica solo los titulares de los medios.
  //            false = solo aparecen los que apruebas (noticias.json).
  noticias: { automaticas: false },

  // Canal de YouTube del podcast. "canal" es el ID que empieza con UC
  // (YouTube Studio → Configuración → Canal → Configuración avanzada).
  // "enlace" es la dirección pública del canal, ej.: "https://www.youtube.com/@tucanal".
  youtube: { canal: "", enlace: "" },
};
