# Espacio 360

Portal de José San Martín Bustos: noticias, análisis político e internacional, economía, ciencia y tecnología, datos y mapas del Maule, Chile y el mundo, y radio.

## Qué hace cada archivo

| Archivo | Para qué sirve |
|---|---|
| `config.js` | Nombre del sitio, autor, correo, canal del podcast y app de idiomas |
| `musica.js` | Modo «Solo música» de la barra: radio en vivo y perfiles de SoundCloud |
| `radio.js` | Modo «Con video»: canciones de YouTube de los canales Rock y Electrónica |
| `noticias.json` | Titulares aprobados por el autor: son los que se ven en la página |
| `noticias-auto.json` | Titulares candidatos que reúne el robot. No se ven en la página. No editar: se reescribe solo |
| `publicaciones.json` | Artículos nuevos |
| `contenido.js` | Temas y artículos de inicio |
| `mundo.js`, `mapa-mundo.js`, `mundo/` | Mapa mundial: fichas de países y regiones. `mundo/tendencias.json` guarda los análisis propios |
| `datos-mundo.mjs` | Trae los datos del Banco Mundial y de Wikidata una vez al mes |
| `marca/` | Logo e íconos |
| `img/pedidos.json` | Lista de fotos libres de Wikimedia Commons: nombre del archivo, descripción y temas |
| `img/banco.json`, `img/*.jpg` | Fotos ya descargadas, con autor y licencia. No editar: lo escribe el robot |
| `titulares.mjs`, `.github/workflows/titulares.yml` | Cada mañana abre un aviso (issue) con titulares para marcar y publica los elegidos, sin usar Claude |
| `imagenes.mjs` | Descarga las fotos nuevas de `img/pedidos.json` y revisa que su licencia sea libre |
| `paginas.mjs`, `pagina.css` | Crea una página propia por artículo y por país, el mapa del sitio para Google, el RSS y «Acerca de» |
| `avisar.mjs` | Avisa a los buscadores cuando hay páginas nuevas |
| `globo.js` | Hace girar lentamente la Tierra del logo de portada |
| `modo.js` | Selector «Diurno / Oscuro» de la barra. Recuerda lo que eligió cada lector |
| `visitas.js` | Contador de visitas (GoatCounter). Se enciende al escribir el código en `contador`, en `config.js` |
| `publicidad.js` | Muestra los avisos que se escriban en `config.js`, siempre con la palabra «Publicidad» |
| `robot.mjs` | Lee los titulares de los medios y los indicadores económicos |
| `.github/workflows/actualizar.yml` | Hace correr el robot una vez al día y publica el sitio |

El robot guarda solo título, medio, fecha y enlace: cada tarjeta lleva a la nota original.

## Fuentes de datos

Banco Mundial (CC BY 4.0), CIA World Factbook vía factbook.json (dominio público), Wikidata (CC0), Natural Earth (dominio público), INE, BCN y SUBREI.
