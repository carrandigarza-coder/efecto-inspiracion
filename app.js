/* Efecto Inspiración: lee los episodios, los muestra y los reproduce. */
{
const CFG = window.SITE_CONFIG || {};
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
  const r = await fetchWithTimeout(CFG.dataUrl || "data/episodes.json", 10000);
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

function renderPlatforms() {
  const L = CFG.links || {};
  const P = [
    ["spotify", "Spotify", "#1db954", "S"],
    ["apple", "Apple Podcasts", "#9933cc", "A"],
    ["youtube", "YouTube", "#e62117", "▶"],
    ["audible", "Audible", "#f7991c", "a"],
    ["instagram", "Instagram", "#d6297d", "◎"],
  ].filter(([k]) => L[k]);
  P.push(["rss", "Feed RSS", "#5e2b8f", "≋"]);
  const href = { ...L, rss: CFG.feedUrl };
  $("platforms").innerHTML = P.map(([k, name, color, icon]) => `
    <a class="platform" href="${esc(href[k])}" target="_blank" rel="noopener">
      <i style="background:${color}">${icon}</i>
      <span>${name}<small>${k === "rss" ? "Para cualquier app de podcasts" : k === "instagram" ? "Síguelo" : "Escúchalo ahí"}</small></span>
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
    if (holder.tagName === "IMG") { holder.src = ep.image || "assets/logo.jpg"; holder.onerror = () => { holder.onerror = null; holder.src = "assets/logo.jpg"; }; }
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
$("menuBtn").addEventListener("click", () => {
  const open = $("nav").classList.toggle("open");
  $("menuBtn").setAttribute("aria-expanded", open);
});
$("nav").addEventListener("click", (e) => { if (e.target.tagName === "A") { $("nav").classList.remove("open"); $("menuBtn").setAttribute("aria-expanded", false); } });
const slide = (dir) => { const g = $("gallery"); g.scrollBy({ left: dir * g.clientWidth * 0.8, behavior: "smooth" }); };
$("gPrev").addEventListener("click", () => slide(-1));
$("gNext").addEventListener("click", () => slide(1));
$("gallery").addEventListener("keydown", (e) => { if (e.key === "ArrowRight") slide(1); if (e.key === "ArrowLeft") slide(-1); });
$("year").textContent = new Date().getFullYear();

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
  $("epCount").textContent = `${eps.length}`;
  if ($("epCount2")) $("epCount2").textContent = `${eps.length}`;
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
