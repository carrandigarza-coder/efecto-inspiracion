/* Inicio: muestra el episodio más nuevo y lleva a su página en el podcast */
{
  const box = document.getElementById("hubLatest");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = (window.SITE_CONFIG && window.SITE_CONFIG.dataUrl) || "data/episodes.json";
  fetch(url, { cache: "no-cache" }).then((r) => r.json()).then((d) => {
    const ep = (d.episodes || []).filter((e) => e.audio).sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
    if (!ep) return;
    const cut = ep.title.lastIndexOf(". ");
    const theme = cut > 0 ? ep.title.slice(0, cut) : ep.title, guest = cut > 0 ? ep.title.slice(cut + 2) : "";
    box.href = "podcast/" + (ep.number ? "#ep-" + ep.number : "");
    box.innerHTML = `${ep.image ? `<img src="${esc(ep.image)}" alt="" loading="lazy">` : ""}
      <span class="badge">Nuevo en el podcast</span>
      <span class="hub-latest-body"><strong>${esc(theme)}</strong>${guest ? `<span>con ${esc(guest)}</span>` : ""}<em>▶ Escuchar</em></span>`;
  }).catch(() => { box.querySelector(".hub-latest-body").textContent = "Escucha el episodio más nuevo"; });
}
