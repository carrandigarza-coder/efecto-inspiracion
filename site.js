/* Menú y año: comunes a todas las páginas */
{
  const btn = document.getElementById("menuBtn"), nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", () => btn.setAttribute("aria-expanded", nav.classList.toggle("open")));
    nav.addEventListener("click", (e) => { if (e.target.tagName === "A") { nav.classList.remove("open"); btn.setAttribute("aria-expanded", false); } });
  }
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
}

/* Envío de formularios (Web3Forms). La access key vive solo en config.js. */
window.sendForm = async (form, subject, msg) => {
  const cfg = window.SITE_CONFIG || {};
  msg.className = "form-msg";
  if (!form.checkValidity()) { msg.textContent = "Revisa que los campos obligatorios estén completos y el correo bien escrito."; msg.classList.add("err"); return; }
  const fd = new FormData(form);
  if (fd.get("_honey")) { form.reset(); msg.textContent = "¡Gracias! Lo recibimos."; return; }
  if (!cfg.formEndpoint || !cfg.formAccessKey) { msg.textContent = "El formulario todavía no está conectado. Intenta más tarde."; msg.classList.add("err"); return; }
  fd.delete("_honey");
  fd.set("access_key", cfg.formAccessKey);
  fd.set("subject", subject);
  fd.set("from_name", "Sitio Efecto Inspiración");
  if (fd.get("correo")) fd.set("email", fd.get("correo"));
  const btn = form.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;
  msg.textContent = "Enviando…";
  try {
    const r = await fetch(cfg.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.success !== true) throw new Error(j.message || String(r.status));
    form.reset();
    msg.textContent = "¡Gracias! Lo recibimos.";
  } catch (e) {
    console.warn("Formulario:", e && e.message);
    msg.textContent = "No se pudo enviar. Intenta de nuevo en un momento.";
    msg.classList.add("err");
  } finally { if (btn) btn.disabled = false; }
};
