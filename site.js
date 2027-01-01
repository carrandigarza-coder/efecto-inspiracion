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

/* Envío de formularios (FormSubmit). El correo de destino vive solo en config.js. */
window.sendForm = async (form, subject, msg) => {
  const cfg = window.SITE_CONFIG || {};
  msg.className = "form-msg";
  if (!form.checkValidity()) { msg.textContent = "Revisa que los campos obligatorios estén completos y el correo bien escrito."; msg.classList.add("err"); return; }
  const fd = new FormData(form);
  if (fd.get("_honey")) { form.reset(); msg.textContent = "¡Gracias! Lo recibimos."; return; }
  if (!cfg.formEndpoint) { msg.textContent = "El formulario todavía no está conectado. Intenta más tarde."; msg.classList.add("err"); return; }
  fd.set("_subject", subject);
  fd.set("_captcha", "false");
  fd.set("_template", "table");
  const btn = form.querySelector('button[type="submit"]');
  if (btn) btn.disabled = true;
  msg.textContent = "Enviando…";
  try {
    const r = await fetch(cfg.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== "true") throw new Error(j.message || String(r.status));
    form.reset();
    msg.textContent = "¡Gracias! Lo recibimos.";
  } catch (e) {
    console.warn("Formulario:", e && e.message);
    const pendiente = /activ/i.test((e && e.message) || "");
    msg.textContent = pendiente
      ? "Estamos terminando de activar este formulario. Por favor intenta de nuevo más tarde."
      : "No se pudo enviar. Intenta de nuevo en un momento.";
    msg.classList.add("err");
  } finally { if (btn) btn.disabled = false; }
};
