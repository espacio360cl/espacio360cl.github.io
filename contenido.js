// =====================================================================
//  ARTÍCULOS — cada bloque { ... } es un artículo.
//  Para publicar uno nuevo, copia un bloque, cambia el id y los textos,
//  y ponlo al principio de la lista (los más nuevos van arriba).
//  "cat" es la categoría principal; "tambien", las otras pestañas donde aparece.
//  "cuerpo" es una lista de párrafos. "fuentes" es opcional.
// =====================================================================

window.CATEGORIAS = [
  "Análisis internacional",
  "Geopolítica y conflictos",
  "Diplomacia y foros internacionales",
  "Análisis político",
  "Ciencia política",
  "Filosofía política",
  "Historia",
  "Arqueología",
  "Economía y comercio exterior",
  "Tecnología e IA",
  "Chile",
  "Maule",
  "Medio ambiente",
];

window.PUBLICACIONES = [
  {
    id: "conflictos-cinco-preguntas",
    imagen: "naciones-unidas",
    cat: "Geopolítica y conflictos",
    tambien: ["Análisis internacional", "Ciencia política"],
    fecha: "2026-12-20",
    titulo: "Cómo leer un conflicto internacional en cinco preguntas",
    resumen: "Un método breve para analizar cualquier conflicto sin perderse en el ruido diario de las noticias.",
    cuerpo: [
      "Las noticias sobre un conflicto llegan en fragmentos: un ataque, una declaración, una sanción. Para entender qué está en juego conviene ordenar la información con un método simple que se pueda repetir en cada caso.",
      "Primero, ¿quiénes son los actores? No solo los Estados: también grupos armados, gobiernos locales, empresas, organismos internacionales y diásporas. Segundo, ¿qué quiere cada uno? Hay que distinguir lo que declaran de sus intereses de fondo: seguridad, territorio, recursos o legitimidad ante su propia población. Tercero, ¿con qué capacidades cuentan? Militares, económicas, diplomáticas y de comunicación.",
      "Cuarto, ¿quién apoya a quién? Las alianzas y los apoyos externos cambian el equilibrio y explican por qué algunos conflictos se prolongan durante años. Quinto, ¿qué escenarios son posibles? Escalada, estancamiento, negociación o acuerdo; para cada uno, vale la pena preguntarse qué señales lo anticiparían.",
      "Este esquema guiará los análisis de conflictos del sitio, siempre separando los hechos verificados de las interpretaciones.",
    ],
  },
  {
    id: "balanza-comercial",
    imagen: "puerto",
    cat: "Economía y comercio exterior",
    tambien: ["Maule", "Chile"],
    fecha: "2026-12-20",
    titulo: "Balanza comercial: qué mide y por qué importa a una región exportadora",
    resumen: "Superávit y déficit no son buenos o malos por sí solos: lo que importa es qué se vende, qué se compra y cómo se financia.",
    cuerpo: [
      "La balanza comercial compara lo que un país vende al exterior (exportaciones) con lo que compra (importaciones) en un período. Si exporta más de lo que importa, tiene superávit; si ocurre lo contrario, déficit.",
      "Un superávit no es positivo por definición, ni un déficit es negativo por definición: un país puede importar mucha maquinaria hoy para producir más mañana. Lo relevante es la composición del comercio y cómo se financia la diferencia.",
      "En una región agroexportadora como el Maule, el comercio exterior se nota directamente en el empleo. Los precios internacionales de la fruta y el vino, el tipo de cambio y las condiciones de acceso a mercados como China, Estados Unidos o Europa influyen en cuánto se planta, se cosecha y se contrata.",
    ],
  },
  {
    id: "modelo-de-lenguaje",
    imagen: "centro-datos",
    cat: "Tecnología e IA",
    fecha: "2026-12-20",
    titulo: "Qué es un modelo de lenguaje, en palabras simples",
    resumen: "Cómo funcionan las herramientas de IA que redactan y resumen textos, y tres hábitos para usarlas bien.",
    cuerpo: [
      "Un modelo de lenguaje es un programa entrenado con enormes cantidades de texto para predecir qué palabras siguen a otras. De esa habilidad, aplicada a gran escala, surgen capacidades como redactar, resumir, traducir o programar.",
      "No sabe las cosas como una persona ni consulta una enciclopedia por defecto: produce la respuesta más probable según lo que aprendió. Por eso puede equivocarse con total seguridad aparente, sobre todo en cifras, fechas y citas.",
      "Usarlo bien implica tres hábitos: pedirle fuentes, contrastar los datos importantes con documentos oficiales y darle un contexto claro de lo que se necesita. En esta sección seguiremos los avances de la IA y su efecto en el trabajo, el Estado y la economía.",
    ],
  },
  {
    id: "maule-provincias-comunas",
    imagen: "rio-maule",
    cat: "Maule",
    tambien: ["Chile", "Ciencia política"],
    fecha: "2026-12-20",
    titulo: "La Región del Maule: cuatro provincias y treinta comunas",
    resumen: "Cómo se organiza la región en provincias, distritos electorales y circunscripción senatorial.",
    cuerpo: [
      "La Región del Maule está en el centro-sur de Chile, entre la Región de O'Higgins al norte y la de Ñuble al sur, y va desde la costa del Pacífico hasta la cordillera de los Andes. Su capital regional es Talca.",
      "Se divide en cuatro provincias: Talca (10 comunas), Curicó (9), Linares (8) y Cauquenes (3). Para elegir a la Cámara de Diputadas y Diputados tiene dos distritos: el 17, que reúne las provincias de Talca y Curicó, y el 18, que reúne Linares y Cauquenes. Para el Senado forma una sola circunscripción, la 9.",
      "Su economía descansa en la agricultura y la agroindustria (fruta de exportación, vino y cultivos), junto con la actividad forestal y la generación hidroeléctrica en la cordillera. El mapa interactivo de este sitio permite recorrer sus comunas una por una.",
    ],
  },
  {
    id: "plan-descontaminacion",
    imagen: "smog",
    cat: "Medio ambiente",
    fecha: "2026-12-20",
    titulo: "Qué es un plan de descontaminación atmosférica",
    resumen: "El instrumento con que Chile enfrenta el aire contaminado en ciudades como Talca, y qué medidas incluye.",
    cuerpo: [
      "Cuando una zona supera de forma reiterada las normas de calidad del aire, la ley ambiental chilena permite declararla zona saturada y obliga a elaborar un plan de descontaminación atmosférica.",
      "Estos planes fijan metas de reducción de contaminantes. En el centro y sur del país el problema principal es el material particulado fino (MP2,5), que proviene sobre todo de la combustión de leña. Las medidas combinan recambio de calefactores, mejoras térmicas en viviendas, restricciones al uso de leña húmeda y gestión de episodios críticos en invierno.",
      "En el Maule, las comunas de Talca y Maule cuentan con un plan de este tipo. Seguir su cumplimiento es una forma concreta de evaluar la política ambiental en la región.",
    ],
  },
  {
    id: "izquierda-derecha",
    imagen: "asamblea-francesa",
    cat: "Filosofía política",
    tambien: ["Ciencia política"],
    fecha: "2026-12-20",
    titulo: "Izquierda y derecha: de dónde viene la distinción",
    resumen: "Del orden de los asientos en la Asamblea francesa de 1789 al criterio de la igualdad que propuso Norberto Bobbio.",
    cuerpo: [
      "La distinción nació en la Asamblea Nacional francesa de 1789. En el debate sobre el veto del rey, quienes querían darle un veto amplio se sentaron a la derecha del presidente de la asamblea, y quienes buscaban limitarlo, a la izquierda.",
      "Desde entonces los contenidos de cada lado cambiaron muchas veces. El filósofo italiano Norberto Bobbio propuso un criterio que sigue siendo útil: la izquierda pone el acento en reducir las desigualdades, que ve en gran parte como sociales y modificables, mientras la derecha tiende a considerar muchas de ellas como naturales o legítimas.",
      "El eje izquierda-derecha simplifica la realidad: deja fuera otras dimensiones, como autoritarismo frente a libertades, centralismo frente a descentralización o apertura comercial frente a proteccionismo. Por eso, en los análisis del sitio se usará junto a otros ejes.",
    ],
  },
];
