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

  // Formulario "Propón un invitado".
  // Opción A: crea un formulario gratis en formspree.io y pega aquí su URL
  // (algo como "https://formspree.io/f/abcdwxyz").
  formEndpoint: "",
  // Opción B: si no hay formEndpoint, el botón abre un correo a esta dirección.
  contactEmail: "",

  // Contacto de Efecto Inspiración Empresa (página Empresa).
  // Pon el correo y/o el WhatsApp (solo números, con lada: 528112345678).
  // Mientras estén vacíos, la sección dice que el contacto llega pronto.
  empresaContacto: {
    email: "",
    whatsapp: "",
  },
};
