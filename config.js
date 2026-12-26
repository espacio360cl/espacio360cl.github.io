// =====================================================================
//  CONFIGURACIÓN DEL SITIO — edita solo este archivo para cambiar
//  el nombre, el autor, las noticias y el enlace de la app.
//  La música de la radio está en radio.js.
// =====================================================================

window.SITIO = {
  nombre: "Espacio 360",
  lema: "Una mirada en 360 grados. Noticias desde el Maule hacia el mundo.",
  autor: "José San Martín Bustos",
  autorDescripcion:
    "Egresado de Administración Pública y Licenciado en Ciencias Políticas de la Universidad de Concepción. " +
    "Escribe sobre análisis político e internacional, geopolítica, economía y comercio exterior; sobre ciencia, tecnología e innovación; y sobre desarrollo territorial, con ideas para la Región del Maule.",
  correo: "", // ej.: "tucorreo@gmail.com" (queda vacío si no quieres mostrarlo)

  // Enlace de la app de idiomas hecha en Base44 (pégalo cuando la publiques).
  appIdiomas: "",

  // Titulares: true = el robot publica solo los titulares de los medios.
  //            false = solo aparecen los que apruebas (noticias.json).
  noticias: { automaticas: false },

  // INGRESOS. Cada tarjeta de «Apoya» aparece sola cuando completas su dato.
  apoyo: {
    aporte: "",         // «Tu link» de Mercado Pago Chile
    aporteExterior: "", // Ko-fi, Buy Me a Coffee u otro, para personas de otros países
    correo: "",         // correo público para auspicios y encargos de estudios
    libros: [],         // con tu enlace de afiliado: { titulo: "", autor: "", url: "" }
  },

  // CONTADOR DE VISITAS (GoatCounter, gratis). Pega aquí solo el código que eliges
  // al crear la cuenta en goatcounter.com, ej.: "espacio360". Vacío = no se cuenta nada.
  contador: "",

  // PUBLICIDAD. Mientras esté vacío, no se ve ningún aviso.
  publicidad: {
    adsense: "",  // código de Google AdSense, ej.: "ca-pub-1234567890123456"
    bloques: [],  // avisos con tu enlace de afiliado: { marca: "", titulo: "", texto: "", url: "", imagen: "", temas: [] }
  },

  // Canal de YouTube del podcast. "canal" es el ID que empieza con UC
  // (YouTube Studio → Configuración → Canal → Configuración avanzada).
  // "enlace" es la dirección pública del canal, ej.: "https://www.youtube.com/@tucanal".
  youtube: { canal: "", enlace: "" },

  // Qué categorías de artículos abre cada tema del podcast al tocarlo.
  temasCategorias: {
    "Política": ["Análisis político", "Ciencia política", "Filosofía política"],
    "Economía": ["Economía y comercio exterior"],
    "Elecciones": ["Análisis político", "Ciencia política"],
    "Geopolítica": ["Geopolítica y conflictos", "Análisis internacional", "Diplomacia y foros internacionales"],
    "Conflictos y crisis": ["Geopolítica y conflictos"],
    "Tendencias globales": ["Análisis internacional", "Economía y comercio exterior", "Tecnología e IA"],
    "Innovación": ["Tecnología e IA"], "Ciencia": ["Tecnología e IA", "Medio ambiente"], "Tecnología": ["Tecnología e IA"],
    "Chile": ["Análisis político", "Maule", "Economía y comercio exterior", "Medio ambiente"],
    "Problemas del país": ["Maule", "Medio ambiente", "Economía y comercio exterior"], "Vida diaria": ["Maule", "Medio ambiente"],
  },

  // Programas del podcast. "lista" es el ID de la lista de YouTube de cada programa (empieza con PL).
  programas: [
    { nombre: "Modo Avión", frase: "Conversaciones sobre Chile y el mundo", lista: "",
      texto: "Un programa de análisis político en estudio, con conversaciones profundas para analizar lo que las noticias cuentan a la rápida.",
      temas: ["Política", "Economía", "Elecciones", "Geopolítica", "Conflictos y crisis", "Tendencias globales"] },
    { nombre: "Código QR", frase: "Conversaciones sobre innovación, ciencia y tecnología", lista: "",
      texto: "Un programa para entender los avances que están cambiando la forma de vivir, trabajar y producir. El código de la imagen funciona: abre Espacio 360 en el celular.",
      temas: ["Innovación", "Ciencia", "Tecnología"], imagen: "img/programa-codigo-qr.svg", alt: "Las palabras Código QR en blanco sobre negro, junto a un código QR que abre Espacio 360" },
    { nombre: "Haciendo Patria", frase: "Conversaciones sobre los problemas que aquejan a los chilenos", lista: "",
      texto: "Un programa para hablar de los problemas que viven los chilenos y de cómo enfrentarlos.",
      temas: ["Chile", "Problemas del país", "Vida diaria"], imagen: "img/programa-haciendo-patria.jpg", alt: "Bandera de Chile de tela sobre una mesa de madera (imagen creada por computador)" },
  ],
};
