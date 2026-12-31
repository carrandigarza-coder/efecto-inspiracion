# Efecto Inspiración · sitio web

Sitio estático (HTML, CSS y JavaScript, sin dependencias) para el podcast de Jessica Garza.

## Cómo se actualiza solo

1. Al abrir la página, el navegador intenta leer el feed en vivo
   (`https://media.rss.com/efecto-inspiracion/feed.xml`). Si RSS.com lo permite, el episodio
   del martes aparece en cuanto se publica.
2. Si el navegador no puede leer el feed directo (bloqueo CORS), usa `data/episodes.json`.
   Ese archivo lo regenera la GitHub Action `.github/workflows/actualizar-episodios.yml`
   todos los días a las 7:00 a. m. (Monterrey) y cada 3 horas los martes.
   También se puede correr a mano: pestaña **Actions → Actualizar episodios → Run workflow**.

Nadie tiene que editar nada cuando sale un episodio.

## Qué hay en la página

- Portada con el episodio más nuevo y botón para escucharlo.
- Los 6 episodios anteriores.
- Todos los episodios del feed (361 al 31 de diciembre de 2026) con buscador y filtros por tema.
  Los temas se asignan por palabras clave de la descripción, así que pueden fallar a veces.
- Misión del podcast (texto tomado de la descripción oficial del feed).
- Sección de Jessica (pendiente: su texto y su foto).
- Galería de invitados.
- Botones a Spotify, Apple Podcasts, YouTube y el feed RSS.
- Formulario "Propón una historia".
- Reproductor propio fijo abajo: pausa, −15 s, +30 s, velocidad, y recuerda dónde te quedaste.
  Cada episodio tiene su link propio, por ejemplo `#ep-354`.

## Pendientes

- `config.js`: confirmar los links de Apple Podcasts y YouTube; agregar Audible e Instagram.
- `config.js`: conectar el formulario. Lo más simple es crear un formulario gratis en
  formspree.io y pegar su URL en `formEndpoint`, o poner un correo en `contactEmail`.
- `index.html`, sección `#jessica`: texto de Jessica y su foto (por ejemplo `assets/jessica.jpg`).
- `assets/logo.jpg` es una copia de baja resolución del logo; conviene cambiarla por el archivo original.

## Publicar en GitHub Pages

1. El repositorio debe ser público (Settings → General → Danger Zone → Change visibility),
   salvo que la cuenta tenga GitHub Pro.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Settings → Actions → General → Workflow permissions: *Read and write*.
4. Corre la Action una vez a mano para generar `data/episodes.json` desde el feed.
