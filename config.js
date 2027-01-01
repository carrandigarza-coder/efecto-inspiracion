// Ajustes del sitio. Cambia solo lo que está entre comillas.
window.SITE_CONFIG = {
  feedUrl: "https://media.rss.com/efecto-inspiracion/feed.xml",
  // Respaldo que regenera la GitHub Action. No hace falta tocarlo.
  dataUrl: "data/episodes.json",

  // Episodios especiales que no cuentan como historias propias.
  // Se restan de "historias compartidas". Si sale otro especial, súmale 1.
  episodiosEspeciales: 7,

  // Plataformas. Un botón vacío ("") no se muestra.
  links: {
    spotify: "https://open.spotify.com/show/1D9AhQcRqoYI89y58ZL7g2",
    apple: "https://podcasts.apple.com/mx/podcast/efecto-inspiraci%C3%B3n/id1796418990", // por confirmar
    youtube: "https://www.youtube.com/@EfectoInspiraci%C3%B3n", // por confirmar
    audible: "", // pendiente: pegar el link de Audible
    instagram: "https://www.instagram.com/efectoinspiracion",
    facebook: "https://www.facebook.com/share/1AVufC6Ne5/",
  },

  // Formularios del sitio ("Propón un invitado" en Podcast y "Contacto" en Empresa).
  // Se envían solos con FormSubmit (formsubmit.co), sin mostrar el correo en la página.
  // El primer envío hace que a Jessica le llegue un correo de FormSubmit para activarlo (una sola vez).
  // Al activarlo, FormSubmit da un alias aleatorio: reemplaza aquí el correo por ese alias
  // (https://formsubmit.co/ajax/ALIAS) para que el correo tampoco quede en el código.
  formEndpoint: "https://formsubmit.co/ajax/jessica@efectoinspiracion.com",

  // WhatsApp de Efecto Inspiración Empresa (opcional): solo números, con lada (528112345678).
  // Si se llena, aparece un botón de WhatsApp junto al formulario de Empresa.
  empresaWhatsapp: "",
};
