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

  // Formularios del sitio (Podcast, Empresa y Conferencias).
  // Se envían solos con Web3Forms (web3forms.com) al correo de la cuenta de Web3Forms
  // (jessica@efectoinspiracion.com), sin mostrar el correo en la página.
  // La access key de Web3Forms está hecha para ir en el sitio; no es una contraseña.
  formEndpoint: "https://api.web3forms.com/submit",
  formAccessKey: "4db9e7d2-81cc-4e95-b9d7-8e095321cb76",

  // WhatsApp de Efecto Inspiración Empresa (opcional): solo números, con lada (528112345678).
  // Si se llena, aparece un botón de WhatsApp junto al formulario de Empresa.
  empresaWhatsapp: "",
};
