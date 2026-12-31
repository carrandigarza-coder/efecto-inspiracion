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
