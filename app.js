/* Efecto Inspiración: lee los episodios, los muestra y los reproduce. */
{
const CFG = window.SITE_CONFIG || {};
const ROOT = window.SITE_ROOT || "";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* Temas: se asignan por palabras clave del título y la descripción. */
const TOPICS = [
  { id: "duelo", label: "Duelo y pérdida", words: ["duelo", "perdida", "perdio", "perdi ", "fallec", "muerte", "suicidio", "ausencia", "partida"] },
  { id: "salud", label: "Salud", words: ["cancer", "diagnostic", "enfermedad", "trasplante", "alzheimer", "demencia", "linfoma", "tumor", "osteosarcoma", "sintomas", "gluten"] },
  { id: "discapacidad", label: "Discapacidad", words: ["lesion medular", "paralisis", "espina bifida", "movilidad", "caminar", "neurologic", "discapacidad"] },
  { id: "familia", label: "Maternidad y familia", words: ["maternidad", "mama ", "papa ", "papas ", "hijo ", "hija ", "hijos ", "infertilidad", "embarazo"] },
  { id: "adopcion", label: "Adopción", words: ["adopcion", "adoptad"] },
  { id: "fe", label: "Fe", words: ["fe ", "dios ", "espiritual", "oracion"] },
  { id: "proposito", label: "Propósito y servicio", words: ["proposito", "servicio", "vocacion", "emprend", "fundador", "fundadora", "mision ", "lider", "legado", "transformar vidas"] },
  { id: "deporte", label: "Deporte", words: ["deporte", "tenis", "futbol", "clavados", "everest", "medalla", "atleta", "maraton"] },
  { id: "crecimiento", label: "Crecimiento personal", words: ["esencia", "libertad", "reinvent", "exito", "carrera", "sueno", "agradar", "tranquilidad", "responsabilidad", "privilegio", "redescubr"] },
  { id: "adicciones", label: "Adicciones", words: ["alcohol", "sobriedad", "adiccion", "droga"] },
];
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const topicsFor = (ep) => {
  const t = " " + norm(ep.title + " " + ep.summary).replace(/[^a-z0-9]+/g, " ") + " ";
  return TOPICS.filter((tp) => tp.words.some((w) => t.includes(" " + w))).map((tp) => tp.id);
};

/* Fechas y duraciones */
const fmtDate = (iso) => {
  if (!iso) return "";
  try { return new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Monterrey" }); }
  catch { return iso.slice(0, 10); }
};
const fmtDur = (s) => {
  s = Math.round(s || 0);
  const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
};
const clock = (s) => {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
const initials = (ep) => (ep.guest || ep.title).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

/* Portada con respaldo si la imagen no carga */
const art = (ep, alt = "") => ep.image
  ? `<img src="${esc(ep.image)}" alt="${esc(alt)}" loading="lazy" data-fallback="${esc(initials(ep))}">`
  : `<div class="ph">${esc(initials(ep))}</div>`;
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.fallback !== undefined && !img.dataset.done) {
    img.dataset.done = "1";
    const ph = document.createElement("div");
    ph.className = "ph";
    ph.textContent = img.dataset.fallback;
    img.replaceWith(ph);
  }
}, true);

/* ---------- Carga de episodios ---------- */
function parseFeed(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("feed inválido");
  const IT = "http://www.itunes.com/dtds/podcast-1.0.dtd";
  const tx = (el, tag) => el.getElementsByTagName(tag)[0]?.textContent?.trim() || "";
  const itn = (el, tag) => el.getElementsByTagNameNS(IT, tag)[0];
  const plain = (h) => { const d = document.createElement("div"); d.innerHTML = h; return (d.textContent || "").replace(/\s+/g, " ").trim(); };
  const secs = (v) => (v || "").includes(":") ? v.split(":").reduce((a, p) => a * 60 + (+p || 0), 0) : Math.round(+v || 0);
  const ch = doc.getElementsByTagName("channel")[0];
  const episodes = [...ch.getElementsByTagName("item")].map((it) => {
    const title = tx(it, "title");
    const cut = title.lastIndexOf(". ");
    const n = itn(it, "episode")?.textContent?.trim();
    return {
      number: n ? +n : null,
      title,
      theme: cut > 0 ? title.slice(0, cut) : title,
      guest: cut > 0 ? title.slice(cut + 2).replace(/\.$/, "") : "",
      date: tx(it, "pubDate") ? new Date(tx(it, "pubDate")).toISOString() : "",
      audio: it.getElementsByTagName("enclosure")[0]?.getAttribute("url") || "",
      duration: secs(itn(it, "duration")?.textContent),
      image: itn(it, "image")?.getAttribute("href") || "",
      summary: plain(tx(it, "description")),
    };
  }).filter((e) => e.audio);
  return {
    title: tx(ch, "title"),
    description: plain(tx(ch, "description")),
    image: itn(ch, "image")?.getAttribute("href") || "",
    episodes,
    source: "feed",
  };
}

async function fetchWithTimeout(url, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    return r;
  } finally { clearTimeout(t); }
}

async function loadEpisodes() {
  // 1) El feed en vivo: trae el episodio del martes al instante, si el servidor lo permite.
  if (CFG.feedUrl) {
    try {
      const data = parseFeed(await (await fetchWithTimeout(CFG.feedUrl, 6000)).text());
      if (data.episodes.length) return data;
    } catch { /* sigue con el respaldo */ }
  }
  // 2) El respaldo que regenera la GitHub Action.
  const r = await fetchWithTimeout(ROOT + (CFG.dataUrl || "data/episodes.json"), 10000);
  return r.json();
}

/* ---------- Estado ---------- */
let DATA = { episodes: [] };
let active = "todos";
let query = "";

function cardHTML(ep) {
  return `<article class="card">
    <div class="art">${art(ep, ep.guest)}<button class="playbtn" data-play="${ep.id}" aria-label="Escuchar ${esc(ep.title)}">▶</button></div>
    <div class="body">
      <h3>${esc(ep.theme)}</h3>
      ${ep.guest ? `<div class="guest">${esc(ep.guest)}</div>` : ""}
      <div class="meta">${ep.number ? `Episodio ${esc(ep.number)} · ` : ""}${fmtDate(ep.date)} · ${fmtDur(ep.duration)}</div>
    </div>
  </article>`;
}

function renderLatest(ep) {
  $("latest").innerHTML = `
    <div class="art">${art(ep, ep.guest)}<span class="badge">Nuevo episodio</span></div>
    <div class="body">
      <h3>${esc(ep.theme)}</h3>
      ${ep.guest ? `<div class="guest">con ${esc(ep.guest)}</div>` : ""}
      <p class="desc">${esc(ep.summary)}</p>
      <p class="meta">${ep.number ? `Episodio ${esc(ep.number)} · ` : ""}${fmtDate(ep.date)} · ${fmtDur(ep.duration)}</p>
      <button class="btn btn-primary" data-play="${ep.id}">▶ Escuchar ahora</button>
    </div>`;
}

function renderChips() {
  const counts = Object.fromEntries(TOPICS.map((t) => [t.id, 0]));
  DATA.episodes.forEach((e) => e.topics.forEach((t) => counts[t]++));
  const list = [{ id: "todos", label: "Todos", n: DATA.episodes.length }, ...TOPICS.filter((t) => counts[t.id]).map((t) => ({ ...t, n: counts[t.id] }))];
  $("chips").innerHTML = list.map((t) => `<button class="chip" data-topic="${t.id}" aria-pressed="${t.id === active}">${esc(t.label)}<small>${t.n}</small></button>`).join("");
}

function renderList() {
  const q = norm(query).trim();
  const items = DATA.episodes.filter((e) =>
    (active === "todos" || e.topics.includes(active)) &&
    (!q || norm(`${e.title} ${e.summary} ${e.number ?? ""}`).includes(q)));
  const label = Object.fromEntries(TOPICS.map((t) => [t.id, t.label]));
  $("list").innerHTML = items.map((ep) => `<li class="row" id="ep-${ep.id}">
      <div class="art">${art(ep)}</div>
      <div>
        <h3>${esc(ep.theme)}</h3>
        ${ep.guest ? `<div class="guest">${esc(ep.guest)}</div>` : ""}
        ${ep.summary ? `<p class="desc">${esc(ep.summary)}</p>` : ""}
        ${ep.topics.length ? `<div class="tags">${ep.topics.map((t) => `<span class="tag">${esc(label[t])}</span>`).join("")}</div>` : ""}
      </div>
      <div class="side">
        <span class="meta">${ep.number ? `Ep. ${esc(ep.number)} · ` : ""}${fmtDate(ep.date)}<br>${fmtDur(ep.duration)}</span>
        <button class="playbtn" data-play="${ep.id}" aria-label="Escuchar ${esc(ep.title)}">▶</button>
      </div>
    </li>`).join("");
  $("empty").hidden = items.length > 0;
  markNow();
}

function renderGallery() {
  $("gallery").innerHTML = DATA.episodes.filter((e) => e.guest).slice(0, 60).map((ep) => `
    <button class="guest-card" data-play="${ep.id}">
      <div class="art">${art(ep, ep.guest)}</div>
      <div class="body"><strong>${esc(ep.guest)}</strong><span>${esc(ep.theme)}</span></div>
    </button>`).join("");
}

/* Íconos de las plataformas (Simple Icons, CC0) */
const PLATFORM_ICONS = {
  "spotify": "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z",
  "apple": "M5.34 0A5.328 5.328 0 000 5.34v13.32A5.328 5.328 0 005.34 24h13.32A5.328 5.328 0 0024 18.66V5.34A5.328 5.328 0 0018.66 0zm6.525 2.568c2.336 0 4.448.902 6.056 2.587 1.224 1.272 1.912 2.619 2.264 4.392.12.59.12 2.2.007 2.864a8.506 8.506 0 01-3.24 5.296c-.608.46-2.096 1.261-2.336 1.261-.088 0-.096-.091-.056-.46.072-.592.144-.715.48-.856.536-.224 1.448-.874 2.008-1.435a7.644 7.644 0 002.008-3.536c.208-.824.184-2.656-.048-3.504-.728-2.696-2.928-4.792-5.624-5.352-.784-.16-2.208-.16-3 0-2.728.56-4.984 2.76-5.672 5.528-.184.752-.184 2.584 0 3.336.456 1.832 1.64 3.512 3.192 4.512.304.2.672.408.824.472.336.144.408.264.472.856.04.36.03.464-.056.464-.056 0-.464-.176-.896-.384l-.04-.03c-2.472-1.216-4.056-3.274-4.632-6.012-.144-.706-.168-2.392-.03-3.04.36-1.74 1.048-3.1 2.192-4.304 1.648-1.737 3.768-2.656 6.128-2.656zm.134 2.81c.409.004.803.04 1.106.106 2.784.62 4.76 3.408 4.376 6.174-.152 1.114-.536 2.03-1.216 2.88-.336.43-1.152 1.15-1.296 1.15-.023 0-.048-.272-.048-.603v-.605l.416-.496c1.568-1.878 1.456-4.502-.256-6.224-.664-.67-1.432-1.064-2.424-1.246-.64-.118-.776-.118-1.448-.008-1.02.167-1.81.562-2.512 1.256-1.72 1.704-1.832 4.342-.264 6.222l.413.496v.608c0 .336-.027.608-.06.608-.03 0-.264-.16-.512-.36l-.034-.011c-.832-.664-1.568-1.842-1.872-2.997-.184-.698-.184-2.024.008-2.72.504-1.878 1.888-3.335 3.808-4.019.41-.145 1.133-.22 1.814-.211zm-.13 2.99c.31 0 .62.06.844.178.488.253.888.745 1.04 1.259.464 1.578-1.208 2.96-2.72 2.254h-.015c-.712-.331-1.096-.956-1.104-1.77 0-.733.408-1.371 1.112-1.745.224-.117.534-.176.844-.176zm-.011 4.728c.988-.004 1.706.349 1.97.97.198.464.124 1.932-.218 4.302-.232 1.656-.36 2.074-.68 2.356-.44.39-1.064.498-1.656.288h-.003c-.716-.257-.87-.605-1.164-2.644-.341-2.37-.416-3.838-.218-4.302.262-.616.974-.966 1.97-.97z",
  "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  "audible": "M12.008 17.362L24 9.885v2.028l-11.992 7.509L0 11.912V9.886l12.008 7.477zm0-9.378c-2.709 0-5.085 1.363-6.448 3.47.111-.111.175-.175.286-.254 3.374-2.804 8.237-2.17 10.883 1.362l1.758-1.124c-1.394-2.044-3.786-3.454-6.48-3.454m0 3.47a4.392 4.392 0 0 0-3.548 1.821 3.597 3.597 0 0 1 2.139-.697c1.299 0 2.455.666 3.232 1.79l1.679-1.045c-.729-1.157-2.028-1.87-3.501-1.87M3.897 8.412c4.943-3.897 11.929-2.836 15.652 2.344l.031.032 1.822-1.125a11.214 11.214 0 0 0-9.394-5.085c-3.897 0-7.366 1.996-9.394 5.085.364-.412.824-.903 1.283-1.251",
  "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
  "facebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  "rss": "M19.199 24C19.199 13.467 10.533 4.8 0 4.8V0c13.165 0 24 10.835 24 24h-4.801zM3.291 17.415c1.814 0 3.293 1.479 3.293 3.295 0 1.813-1.485 3.29-3.301 3.29C1.47 24 0 22.526 0 20.71s1.475-3.294 3.291-3.295zM15.909 24h-4.665c0-6.169-5.075-11.245-11.244-11.245V8.09c8.727 0 15.909 7.184 15.909 15.91z"
};
const icon = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="#fff" d="${PLATFORM_ICONS[k]}"/></svg>`;

function renderPlatforms() {
  const L = CFG.links || {};
  const P = [
    ["spotify", "Spotify", "#1db954"],
    ["apple", "Apple Podcasts", "#9933cc"],
    ["youtube", "YouTube", "#ff0000"],
    ["audible", "Audible", "#f8991c"],
    ["instagram", "Instagram", "#e4405f"],
    ["facebook", "Facebook", "#0866ff"],
  ].filter(([k]) => L[k]);
  P.push(["rss", "Feed RSS", "#ee802f"]);
  const href = { ...L, rss: CFG.feedUrl };
  $("platforms").innerHTML = P.map(([k, name, color]) => `
    <a class="platform" href="${esc(href[k])}" target="_blank" rel="noopener">
      <i style="background:${color}">${icon(k)}</i>
      <span>${name}<small>${k === "rss" ? "Para cualquier app de podcasts" : (k === "instagram" || k === "facebook") ? "Síguelo" : "Escúchalo ahí"}</small></span>
    </a>`).join("");
  if (L.spotify) $("archiveLink").href = L.spotify;
}

/* ---------- Reproductor ---------- */
const audio = $("audio");
let current = null;
const posKey = (n) => `ei-pos-${n}`;

function play(number, autoplay = true) {
  const ep = DATA.episodes.find((e) => String(e.id) === String(number));
  if (!ep) return;
  $("pErr").hidden = true;
  if (!current || current.id !== ep.id) {
    current = ep;
    audio.src = ep.audio;
    const saved = store.get(posKey(ep.id));
    audio.dataset.resume = saved && saved < ep.duration - 30 ? saved : 0;
    $("pTitle").textContent = ep.title;
    const holder = $("pImg");
    if (holder.tagName === "IMG") { holder.src = ep.image || ROOT + "assets/logo.jpg"; holder.onerror = () => { holder.onerror = null; holder.src = ROOT + "assets/logo.jpg"; }; }
    $("pDur").textContent = clock(ep.duration);
    $("pSeek").max = ep.duration || 100;
    $("player").hidden = false;
    document.body.style.setProperty("--player-h", $("player").offsetHeight + "px");
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: ep.title, artist: "Efecto Inspiración", album: "Jessica Garza", artwork: ep.image ? [{ src: ep.image, sizes: "1400x1400" }] : [] });
    }
    history.replaceState(null, "", "#ep-" + ep.id);
    markNow();
  }
  if (autoplay) audio.play().catch(() => showErr());
}
function showErr() {
  $("pErr").textContent = "No pude reproducir este episodio aquí. Puedes escucharlo en Spotify o en tu app de podcasts.";
  $("pErr").hidden = false;
  setPlayIcon();
}
function markNow() {
  document.querySelectorAll(".row.now").forEach((r) => r.classList.remove("now"));
  if (current) $("ep-" + current.id)?.classList.add("now");
}
function setPlayIcon() {
  const playing = !audio.paused;
  $("pPlay").textContent = playing ? "❚❚" : "▶";
  $("pPlay").setAttribute("aria-label", playing ? "Pausar" : "Reproducir");
}
audio.addEventListener("loadedmetadata", () => {
  if (+audio.dataset.resume) audio.currentTime = +audio.dataset.resume;
  if (audio.duration && isFinite(audio.duration)) { $("pSeek").max = Math.floor(audio.duration); $("pDur").textContent = clock(audio.duration); }
});
let lastSave = 0;
audio.addEventListener("timeupdate", () => {
  $("pCur").textContent = clock(audio.currentTime);
  if (!$("pSeek").matches(":active")) $("pSeek").value = Math.floor(audio.currentTime);
  if (current && Date.now() - lastSave > 5000) { lastSave = Date.now(); store.set(posKey(current.id), Math.floor(audio.currentTime)); }
});
audio.addEventListener("play", setPlayIcon);
audio.addEventListener("pause", setPlayIcon);
audio.addEventListener("error", () => { if (audio.getAttribute("src")) showErr(); });
$("pPlay").addEventListener("click", () => audio.paused ? audio.play().catch(showErr) : audio.pause());
$("pBack").addEventListener("click", () => { audio.currentTime = Math.max(0, audio.currentTime - 15); });
$("pFwd").addEventListener("click", () => { audio.currentTime = audio.currentTime + 30; });
$("pSeek").addEventListener("input", (e) => { audio.currentTime = +e.target.value; });
const RATES = [1, 1.25, 1.5, 2];
$("pRate").addEventListener("click", () => {
  const next = RATES[(RATES.indexOf(audio.playbackRate) + 1) % RATES.length] || 1;
  audio.playbackRate = next;
  $("pRate").textContent = String(next).replace(".", ",") + "×";
});

/* ---------- Eventos de la página ---------- */
document.addEventListener("click", (e) => {
  const p = e.target.closest("[data-play]");
  if (p) { play(p.dataset.play); return; }
  const c = e.target.closest("[data-topic]");
  if (c) { active = c.dataset.topic; renderChips(); renderList(); }
});
$("q").addEventListener("input", (e) => { query = e.target.value; renderList(); });
const slide = (dir) => { const g = $("gallery"); g.scrollBy({ left: dir * g.clientWidth * 0.8, behavior: "smooth" }); };
$("gPrev").addEventListener("click", () => slide(-1));
$("gNext").addEventListener("click", () => slide(1));
$("gallery").addEventListener("keydown", (e) => { if (e.key === "ArrowRight") slide(1); if (e.key === "ArrowLeft") slide(-1); });

/* ---------- Formulario ---------- */
(() => {
  const msg = $("formMsg");
  $("formMode").textContent = CFG.formEndpoint ? "" : CFG.contactEmail
    ? "Al enviar se abre tu correo con la propuesta lista."
    : "El formulario todavía no está conectado a un correo (pendiente de configurar).";
  $("proposal").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    msg.className = "form-msg";
    if (!f.checkValidity()) { msg.textContent = "Llena los cuatro campos, por favor."; msg.classList.add("err"); return; }
    const data = Object.fromEntries(new FormData(f));
    if (CFG.formEndpoint) {
      try {
        const r = await fetch(CFG.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(f) });
        if (!r.ok) throw new Error(r.status);
        msg.textContent = "¡Gracias! Recibimos tu propuesta.";
        f.reset();
      } catch { msg.textContent = "No se pudo enviar. Intenta de nuevo en un momento."; msg.classList.add("err"); }
    } else if (CFG.contactEmail) {
      const body = `Nombre: ${data.nombre}\nCorreo: ${data.correo}\nPropongo a: ${data.invitado}\n\n${data.historia}`;
      location.href = `mailto:${CFG.contactEmail}?subject=${encodeURIComponent("Propuesta de invitado para Efecto Inspiración")}&body=${encodeURIComponent(body)}`;
      msg.textContent = `Se abrió tu correo. Si no, escríbenos a ${CFG.contactEmail}.`;
    } else {
      msg.textContent = "El formulario aún no está conectado, así que tu propuesta no se envió.";
      msg.classList.add("err");
    }
  });
})();

/* ---------- Arranque ---------- */
loadEpisodes().then((data) => {
  data.episodes = (data.episodes || []).filter((e) => e.audio).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  data.episodes.forEach((e, i) => { e.topics = topicsFor(e); e.id = e.number ?? "x" + (data.episodes.length - i); });
  DATA = data;
  const eps = data.episodes;
  if (!eps.length) throw new Error("sin episodios");
  renderLatest(eps[0]);
  $("recentGrid").innerHTML = eps.slice(1, 7).map(cardHTML).join("");
  const historias = Math.max(0, eps.length - (Number(CFG.episodiosEspeciales) || 0));
  $("epCount").textContent = `${historias}`;
  if ($("epCount2")) $("epCount2").textContent = `${historias}`;
  $("listNote").textContent = `Los ${eps.length} episodios, con su audio aquí mismo.`;
  renderChips();
  renderList();
  renderGallery();
  const m = location.hash.match(/^#ep-(x?\d+)$/);
  if (m) { play(m[1], false); $("ep-" + m[1])?.scrollIntoView({ block: "center" }); }
}).catch(() => {
  $("latest").innerHTML = `<div class="latest-skel">No pude cargar los episodios ahorita. Puedes escucharlos en <a href="${esc(CFG.links?.spotify || "#escucha")}">Spotify</a>.</div>`;
});
renderPlatforms();
}
