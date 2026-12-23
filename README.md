# Espacio 360

Portal de José San Martín Bustos: noticias, análisis político e internacional, economía, ciencia y tecnología, datos y mapas del Maule, Chile y el mundo, y radio.

## Qué hace cada archivo

| Archivo | Para qué sirve |
|---|---|
| `config.js` | Nombre del sitio, autor, correo, canal del podcast y app de idiomas |
| `radio.js` | Canciones de los canales Rock y Electrónica |
| `noticias.json` | Titulares aprobados por el autor: son los que se ven en la página |
| `noticias-auto.json` | Titulares candidatos que reúne el robot. No se ven en la página. No editar: se reescribe solo |
| `publicaciones.json` | Artículos nuevos |
| `contenido.js` | Temas y artículos de inicio |
| `mundo.js`, `mapa-mundo.js`, `mundo/` | Mapa mundial: fichas de países y regiones. `mundo/tendencias.json` guarda los análisis propios |
| `datos-mundo.mjs` | Trae los datos del Banco Mundial y de Wikidata una vez al mes |
| `marca/` | Logo e íconos |
| `img/pedidos.json` | Lista de fotos libres de Wikimedia Commons: nombre del archivo, descripción y temas |
| `img/banco.json`, `img/*.jpg` | Fotos ya descargadas, con autor y licencia. No editar: lo escribe el robot |
| `imagenes.mjs` | Descarga las fotos nuevas de `img/pedidos.json` y revisa que su licencia sea libre |
| `robot.mjs` | Lee los titulares de los medios y los indicadores económicos |
| `.github/workflows/actualizar.yml` | Hace correr el robot una vez al día y publica el sitio |

El robot guarda solo título, medio, fecha y enlace: cada tarjeta lleva a la nota original.

## Fuentes de datos

Banco Mundial (CC BY 4.0), CIA World Factbook vía factbook.json (dominio público), Wikidata (CC0), Natural Earth (dominio público), INE, BCN y SUBREI.
