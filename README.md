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

## Estructura

Efecto Inspiración es el sitio principal y de ahí salen las áreas:

- `index.html`: inicio. Presenta la marca, el episodio más nuevo, tarjetas a cada área y el texto de Jessica.
- `podcast/`: todos los episodios con reproductor, buscador, filtros por tema, invitados, plataformas y el formulario.
- `libros/`: «Efecto Inspiración. El poder de tu historia» (con link a Amazon) y «¡Atrévete!» (portada lista; faltan descripción y link de compra).
- `empresa/`: Efecto Inspiración Empresa (próximamente).
- `jessica/`: quién es Jessica.

Para agregar un área nueva: copia una carpeta (por ejemplo `empresa/`), cambia su contenido y agrega el link
en el menú de cada página.

Archivos comunes: `styles.css`, `site.js` (menú), `config.js` (links). El podcast usa `app.js`;
el inicio usa `hub.js`.

## Pendientes

- `config.js`: confirmar los links de Apple Podcasts y YouTube; agregar Audible.
- «¡Atrévete!»: descripción y link de compra en `libros/index.html`.
- Efecto Inspiración Empresa: contenido en `empresa/index.html`.
- Formularios (Podcast y Empresa): se envían con FormSubmit al correo puesto en `formEndpoint`
  de `config.js`. El primer envío manda a Jessica un correo para activarlo; luego cambia el correo
  por el alias que da FormSubmit. El correo no aparece en ninguna página.
- `assets/logo.jpg` es una copia de baja resolución del logo; conviene cambiarla por el archivo original.

## Publicar en GitHub Pages

1. El repositorio debe ser público (Settings → General → Danger Zone → Change visibility),
   salvo que la cuenta tenga GitHub Pro.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Settings → Actions → General → Workflow permissions: *Read and write*.
4. Corre la Action una vez a mano para generar `data/episodes.json` desde el feed.

## Dominio
El sitio vive en https://efectoinspiracion.com (archivo `CNAME`). DNS en Network Solutions:
- 4 registros A en `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- CNAME en `www`: carrandigarza-coder.github.io
Cuando GitHub emita el certificado, activar "Enforce HTTPS" en Settings > Pages del repo.
