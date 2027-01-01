#!/usr/bin/env python3
"""Genera la versión en inglés del sitio (carpeta en/) a partir de las páginas en español.

Uso:  python3 scripts/build_en.py   (desde la raíz del repositorio)

Cada vez que cambies un texto en español, agrega o ajusta su traducción en PAGES o COMMON
y vuelve a correr el script. Si una frase en español ya no existe, el script avisa y se detiene.
También pone en las páginas en español el selector ES / EN y los enlaces hreflang.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://efectoinspiracion.com"

# ruta en español -> ruta pública
ROUTES = {
    "index.html": "/",
    "podcast/index.html": "/podcast/",
    "libros/index.html": "/libros/",
    "empresa/index.html": "/empresa/",
    "jessica/index.html": "/jessica/",
}

# Se aplican en todas las páginas, después de las de cada página. (español, inglés)
COMMON = [
    ('<html lang="es-MX">', '<html lang="en">'),
    ('content="es_MX"', 'content="en_US"'),
    ('>Menú</button>', '>Menu</button>'),
    ('>Inicio</a>', '>Home</a>'),
    ('>Libros</a>', '>Books</a>'),
    ('>Empresa</a>', '>Business</a>'),
    ('>Quién es Jessica</a>', '>About Jessica</a>'),
    ('<span class="area-tag">Libros</span>', '<span class="area-tag">Books</span>'),
    ('<span class="area-tag">Empresa</span>', '<span class="area-tag">Business</span>'),
    ('<span class="area-tag">Quién es Jessica</span>', '<span class="area-tag">About Jessica</span>'),
    ('<em>Ir al podcast</em>', '<em>Go to the podcast</em>'),
    ('<em>Ver los libros</em>', '<em>See the books</em>'),
    ('<em>Saber más</em>', '<em>Learn more</em>'),
    ('<em>Conocerla</em>', '<em>Meet her</em>'),
    ('«Efecto Inspiración. El poder de tu historia» y «¡Atrévete!».', '«Efecto Inspiración. El poder de tu historia» and «¡Atrévete!».'),
    ('Firma de comunicación estratégica: narrativas que conectan.', 'A strategic communications firm: narratives that connect.'),
    ('Tu nombre<input', 'Your name<input'),
    ('Tu correo<input', 'Your email<input'),
    ('Teléfono <span class="opt">', 'Phone <span class="opt">'),
    ('(opcional)', '(optional)'),
]

PAGES = {
"index.html": [
    ('content="Sitio de una marca de historias inspiradoras con podcast, libros y una sección para empresas. Página de inicio con tarjetas hacia cada área, el episodio más reciente y el texto de su creadora sobre por qué existe. Diseño morado y aqua."',
     'content="English version of the site of a brand of inspiring stories, with a podcast, books and a section for organizations. Home page with cards for each area and its creator\'s text on why it exists. Purple and aqua design."'),
    ('Efecto Inspiración, de Jessica Garza: el podcast, los libros y Efecto Inspiración Empresa.', 'Efecto Inspiración by Jessica Garza: the podcast, the books and Efecto Inspiración Empresa.'),
    ('<h1>Historias que dejan huella</h1>', '<h1>Stories that leave a mark</h1>'),
    ('<p class="cover-motto">Inspirar · Transformar · Trascender</p>', '<p class="cover-motto">Inspire · Transform · Transcend</p>'),
    ('▶ Ver el video completo', '▶ Watch the full video'),
    ('>Explorar</a>', '>Explore</a>'),
    ('aria-label="Ir a Explora Efecto Inspiración"', 'aria-label="Go to Explore Efecto Inspiración"'),
    ('aria-label="Video de Efecto Inspiración"', 'aria-label="Efecto Inspiración video"'),
    ('aria-label="Cerrar video"', 'aria-label="Close video"'),
    ('title="Video de Efecto Inspiración"', 'title="Efecto Inspiración video"'),
    ('<h2>Explora Efecto Inspiración</h2>', '<h2>Explore Efecto Inspiración</h2>'),
    ('<strong>Historias que dejan huella</strong>', '<strong>Stories that leave a mark</strong>'),
    ('Más de 350 conversaciones, un episodio nuevo cada martes. Escúchalos aquí mismo.', 'More than 350 conversations in Spanish, with a new episode every Tuesday. Listen right here.'),
    ('<strong>Los libros de Jessica</strong>', "<strong>Jessica's books</strong>"),
    ('Creadora de Efecto Inspiración, autora y conferencista.', 'Creator of Efecto Inspiración, author and speaker.'),
    ('<h2>Por qué existe Efecto Inspiración</h2>', '<h2>Why Efecto Inspiración exists</h2>'),
    ('<p>Estoy convencida de que la vida es un viaje más que un destino. Es una travesía que nos regala la oportunidad de soñar y aterrizar, de reír y llorar, de sembrar y cosechar. Y es en este viaje donde logramos ver que tenemos un propósito y que nuestra historia es una obra de arte llena de matices y colores que hacen única nuestra existencia.</p>',
     '<p>I am convinced that life is a journey more than a destination. It is a voyage that gives us the chance to dream and to land, to laugh and to cry, to sow and to reap. And it is on this journey that we come to see that we have a purpose, and that our story is a work of art full of shades and colors that make our existence unique.</p>'),
    ('<p>Mientras construimos nuestra propia historia, descubrimos que al rodearnos de personas virtuosas logramos ir más lejos y con mayor vitalidad. Aprender de otros es como encontrar un atajo en el camino; es tomar la vitamina que nos revitaliza; es descubrir un medio que nos inspira.</p>',
     '<p>As we build our own story, we discover that when we surround ourselves with virtuous people, we go further and with more vitality. Learning from others is like finding a shortcut on the road; it is taking the vitamin that revives us; it is finding something that inspires us.</p>'),
    ('<p>Con esta idea nace Efecto Inspiración. Empezó como un podcast, un espacio de diálogo con personas que con sus acciones han dejado huella en diversos ámbitos. Hoy también vive en los libros, donde esas reflexiones se vuelven páginas, y en Efecto Inspiración Empresa, donde acompañamos a organizaciones a descubrir y contar su propia historia con sentido.</p>',
     '<p>This is the idea behind Efecto Inspiración. It began as a podcast, a space for conversation with people whose actions have left a mark in many fields. Today it also lives in books, where those reflections become pages, and in Efecto Inspiración Empresa, where we help organizations discover and tell their own story with meaning.</p>'),
    ('<p>Porque todos tenemos una historia poderosa, capaz de inspirar y transformar a quienes nos rodean. Inspirar, transformar, trascender: ese es el efecto que buscamos dejar en mentes y corazones.</p>',
     '<p>Because we all have a powerful story, one that can inspire and transform the people around us. Inspire, transform, transcend: that is the effect we hope to leave on minds and hearts.</p>'),
    ('<p class="sign">Jessica Garza, creadora y conductora</p>', '<p class="sign">Jessica Garza, creator and host</p>'),
],
"podcast/index.html": [
    ('content="Página de un podcast en español de historias de vida. Se escuchan todos los episodios con un reproductor propio, se buscan por tema o invitado y hay una galería de invitados y un formulario para proponer historias."',
     'content="English page of a Spanish-language podcast of life stories. Every episode plays in its own player, can be searched by topic or guest, and there is a guest gallery and a form to suggest stories."'),
    ('Escucha todos los episodios del podcast Efecto Inspiración con Jessica Garza. Un episodio nuevo cada martes.', 'Listen to every episode of the Efecto Inspiración podcast with Jessica Garza, in Spanish. A new episode every Tuesday.'),
    ('<p class="kicker">El podcast de Jessica Garza</p>', "<p class=\"kicker\">Jessica Garza's podcast</p>"),
    ('<h1>Historias de quienes han dejado huella</h1>', '<h1>Stories of people who have left a mark</h1>'),
    ('Efecto Inspiración busca compartir las historias de quienes con sus acciones han dejado huella en diversos ámbitos.', 'Efecto Inspiración shares the stories of people whose actions have left a mark in many fields.'),
    ('<span id="epCount">Más de 350</span> historias que se escuchan en más de 40 países', '<span id="epCount">More than 350</span> stories in Spanish, heard in more than 40 countries'),
    ('>Ver todos los episodios</a>', '>See all episodes</a>'),
    ('>Seguir en tu app</a>', '>Follow in your app</a>'),
    ('Cargando el episodio más nuevo…', 'Loading the newest episode…'),
    ('<h2>Lo más reciente</h2>', '<h2>Latest episodes</h2>'),
    ('class="more">Todos los episodios</a>', 'class="more">All episodes</a>'),
    ('<h2>El podcast</h2>', '<h2>The podcast</h2>'),
    ('<span>historias compartidas</span>', '<span>stories shared</span>'),
    ('<span>países donde se escucha</span>', '<span>countries where people listen</span>'),
    ('<strong>Martes</strong><span>un episodio nuevo cada semana</span>', '<strong>Tuesdays</strong><span>a new episode every week</span>'),
    ('<li><strong>Impactar</strong> tu mente y tu corazón</li>', '<li><strong>Move</strong> your mind and your heart</li>'),
    ('<li><strong>Conectarte</strong> con tu esencia</li>', '<li><strong>Connect</strong> with your essence</li>'),
    ('<li><strong>Despertar</strong> tu creatividad</li>', '<li><strong>Awaken</strong> your creativity</li>'),
    ('<li><strong>Descubrir</strong> que no hay límites</li>', '<li><strong>Discover</strong> that there are no limits</li>'),
    ('<p class="motto">Inspirar. Transformar. Trascender.</p>', '<p class="motto">Inspire. Transform. Transcend.</p>'),
    ('<h2>Invitados</h2>', '<h2>Guests</h2>'),
    ('aria-label="Invitados anteriores"', 'aria-label="Previous guests"'),
    ('aria-label="Más invitados"', 'aria-label="More guests"'),
    ('aria-label="Galería de invitados"', 'aria-label="Guest gallery"'),
    ('<h2>Escúchalo donde quieras</h2>', '<h2>Listen wherever you like</h2>'),
    ('Síguelo en tu app y te llega cada episodio el martes en la mañana.', 'Follow it in your app and each new episode arrives on Tuesday morning.'),
    ('<h2>¿Conoces una historia que inspira?</h2>', '<h2>Do you know an inspiring story?</h2>'),
    ('Cuéntanos de alguien cuya vida pueda ayudar a otros. Puede ser tu historia o la de alguien cercano.', 'Tell us about someone whose life could help others. It can be your own story or the story of someone close to you.'),
    ('¿A quién propones?<input', 'Who would you suggest?<input'),
    ('Su historia en pocas líneas<textarea', 'Their story in a few lines<textarea'),
    ('>Enviar propuesta</button>', '>Send suggestion</button>'),
    ('<h2>Todos los episodios</h2>', '<h2>All episodes</h2>'),
    ('<span class="sr">Buscar episodios</span>', '<span class="sr">Search episodes</span>'),
    ('placeholder="Busca por invitado, tema o palabra"', 'placeholder="Search by guest, topic or word (in Spanish)"'),
    ('aria-label="Filtrar por tema"', 'aria-label="Filter by topic"'),
    ('No encontré episodios con esa búsqueda.', 'No episodes match that search.'),
    ('También puedes escuchar todos los episodios en', 'You can also listen to every episode on'),
    ('aria-label="Avanzar en el episodio"', 'aria-label="Move through the episode"'),
    ('aria-label="Regresar 15 segundos"', 'aria-label="Back 15 seconds"'),
    ('aria-label="Reproducir"', 'aria-label="Play"'),
    ('aria-label="Adelantar 30 segundos"', 'aria-label="Forward 30 seconds"'),
    ('aria-label="Velocidad"', 'aria-label="Speed"'),
],
"libros/index.html": [
    ('<title>Libros · Efecto Inspiración</title>', '<title>Books · Efecto Inspiración</title>'),
    ('content="Libros · Efecto Inspiración"', 'content="Books · Efecto Inspiración"'),
    ('content="Página con los libros de una autora mexicana, con portada, resumen y botón para comprar en Amazon. Diseño morado y aqua."',
     'content="English page with the books of a Mexican author, with covers, summaries and a button to buy on Amazon. Purple and aqua design."'),
    ('Los libros de Jessica Garza: «Efecto Inspiración. El poder de tu historia» y «¡Atrévete!».', "Jessica Garza's books: «Efecto Inspiración. El poder de tu historia» and «¡Atrévete!»."),
    ('<p class="kicker dark">Libros</p>', '<p class="kicker dark">Books</p>'),
    ('<h1>Los libros de Jessica Garza</h1>', '<h1>Books by Jessica Garza</h1>'),
    ('Historias, reflexiones y herramientas para descubrir el poder de tu propia historia.', 'Stories, reflections and tools to discover the power of your own story. Both books are written in Spanish.'),
    ('alt="Portada del libro Efecto Inspiración. El poder de tu historia, de Jessica Garza"', 'alt="Cover of the book Efecto Inspiración. El poder de tu historia, by Jessica Garza"'),
    ('<p class="kicker">Libro</p>', '<p class="kicker">Book</p>'),
    ('<p class="kicker dark">Libro</p>', '<p class="kicker dark">Book</p>'),
    ('<p>Jessica Garza, impulsada por su curiosidad insaciable por conocer las historias de personas inspiradoras, creó el pódcast Efecto Inspiración. A lo largo de su recorrido por cientos de historias, se preguntó: ¿qué factores tienen en común estas personas para ser una fuente de inspiración?</p>',
     '<p>Driven by her insatiable curiosity about the stories of inspiring people, Jessica Garza created the Efecto Inspiración podcast. After hundreds of stories, she asked herself: what do these people have in common that makes them a source of inspiration?</p>'),
    ('<p>Este libro surge de esa reflexión. A través de sus páginas, Jessica nos muestra que todos tenemos una historia poderosa capaz de inspirar y transformar vidas, y que todos podemos ser una influencia significativa si sabemos cómo hacerlo.</p>',
     '<p>This book grew out of that question. Through its pages, Jessica shows us that we all have a powerful story that can inspire and transform lives, and that we can all be a meaningful influence if we know how.</p>'),
    ('<p>Te ayudará a descubrir las virtudes ocultas en tu propia historia y cómo pueden impactar a quienes te rodean, para crear un mundo donde podamos reconocernos en el otro con amor y empatía.</p>',
     '<p>It will help you discover the hidden virtues in your own story and how they can touch the people around you, to build a world where we can recognize ourselves in one another with love and empathy.</p>'),
    ('>Comprar en Amazon</a>', '>Buy on Amazon</a>'),
    ('alt="Portada del libro ¡Atrévete!, de Jessica Garza"', 'alt="Cover of the book ¡Atrévete!, by Jessica Garza"'),
    ('<p>Jessica Garza ha vivido en un mundo armónico y cuidado durante toda su corta existencia. Comúnmente, quienes se han enfrentado a escasas frustraciones y carecen de experiencias penosas no constituyen, precisamente, un caldo de cultivo idóneo para que emerjan, con el tiempo, como seres humanos extraordinarios, ya que una vida de permanente confort y ausencia de dolor suele causar, entre otras cosas, un estado de adormecimiento de la conciencia, particularmente la social.</p>',
     '<p>Jessica Garza has lived in a harmonious, sheltered world for all of her short life. People who have faced few frustrations and have no painful experiences are not usually fertile ground for becoming, in time, extraordinary human beings, since a life of constant comfort and no pain tends to cause, among other things, a kind of numbness of conscience, especially social conscience.</p>'),
    ('<p>Nuestra Jessica es una rara excepción: a medida que crecía, observaba que SU realidad difería de otras realidades, algunas de ellas, terriblemente dramáticas, lo que la obligó a reordenar su jerarquía de valores.</p>',
     '<p>Our Jessica is a rare exception: as she grew up, she saw that HER reality was different from other realities, some of them terribly dramatic, and that forced her to rethink what she valued most.</p>'),
    ('<p>En <em>¡Atrévete!</em> encontrarás no sólo un relato de la odisea de Jessica y su equipo para hacer realidad un sueño... hallarás también inspiración y la motivación que quizá te esté haciendo falta para emprender aquel proyecto que permanece latente dentro de ti.</p>',
     '<p>In <em>¡Atrévete!</em> you will find not only the story of the odyssey of Jessica and her team to make a dream come true... you will also find inspiration, and perhaps the motivation you have been missing to start that project still waiting inside you.</p>'),
],
"empresa/index.html": [
    ('<title>Empresa · Efecto Inspiración</title>', '<title>Business · Efecto Inspiración</title>'),
    ('content="Empresa · Efecto Inspiración"', 'content="Business · Efecto Inspiración"'),
    ('content="Página de una firma de comunicación estratégica que crea narrativas para empresas e instituciones: quiénes son, por qué las historias tienen poder y cómo trabajan. Diseño azul marino y bronce."',
     'content="English page of a strategic communications firm that creates narratives for companies and institutions: who they are, why stories have power and how they work. Navy and bronze design."'),
    ('content="Efecto Inspiración Empresa: firma de comunicación estratégica que crea narrativas que conectan a empresas, instituciones y líderes con sus públicos."',
     'content="Efecto Inspiración Empresa: a strategic communications firm that creates narratives connecting companies, institutions and leaders with their audiences."'),
    ('<h1>Narrativas que conectan</h1>', '<h1>Narratives that connect</h1>'),
    ('<p class="emp-motto">Inspirar · Transformar · Trascender</p>', '<p class="emp-motto">Inspire · Transform · Transcend</p>'),
    ('href="#contacto">Contáctanos</a>', 'href="#contacto">Contact us</a>'),
    ('<h2>¿Quiénes somos?</h2>', '<h2>Who we are</h2>'),
    ('Somos una firma de comunicación estratégica que ayuda a empresas, instituciones y líderes a construir puentes mediante la creación de narrativas que generen conexiones emocionales con sus distintos públicos.',
     'We are a strategic communications firm that helps companies, institutions and leaders build bridges by creating narratives that forge emotional connections with their different audiences.'),
    ('<h2>¿Por qué un puente?</h2>', '<h2>Why a bridge?</h2>'),
    ('El puente es el símbolo de Efecto Inspiración Empresa. Un puente dice, sin explicarse:', 'The bridge is the symbol of Efecto Inspiración Empresa. Without needing to explain itself, a bridge says:'),
    ('<strong>Conectamos mundos</strong>', '<strong>We connect worlds</strong>'),
    ('<li>Estrategia ↔ personas</li><li>Marca ↔ públicos</li><li>Discurso ↔ experiencia</li>', '<li>Strategy ↔ people</li><li>Brand ↔ audiences</li><li>Message ↔ experience</li>'),
    ('<strong>Traducimos</strong><p>Ideas complejas en mensajes humanos. Valores abstractos en narrativas vivas.</p>', '<strong>We translate</strong><p>Complex ideas into human messages. Abstract values into living narratives.</p>'),
    ('<strong>No imponemos</strong><p>Un puente no empuja a cruzar: <b>invita</b>.</p>', "<strong>We don't impose</strong><p>A bridge doesn't push you across: it <b>invites</b> you.</p>"),
    ('<strong>Sostiene peso</strong><p>Confianza, cambio, conversaciones difíciles. Eso es justo lo que las empresas necesitan hoy.</p>', '<strong>It carries weight</strong><p>Trust, change, difficult conversations. That is exactly what companies need today.</p>'),
    ('«Aquí se generan conexiones con sentido y responsabilidad.»', '“This is where connections are made with meaning and responsibility.”'),
    ('<h2>¿Por qué las narrativas tienen poder?</h2>', '<h2>Why do narratives have power?</h2>'),
    ('<strong>Conexión</strong><p>Crean conexiones emocionales a través de experiencias e historias compartidas.</p>', '<strong>Connection</strong><p>They create emotional connections through shared experiences and stories.</p>'),
    ('<strong>Decisión</strong><p>Las emociones provocan las actitudes que impulsan la toma de decisiones. Actitudes positivas generan resultados superiores.</p>', '<strong>Decision</strong><p>Emotions shape the attitudes that drive decisions. Positive attitudes lead to better results.</p>'),
    ('<h2>Narrativas personalizadas</h2>', '<h2>Tailored narratives</h2>'),
    ('Partimos de historias reales… vivencias de carne y hueso que revelan la esencia de una organización, provocando empatía y cercanía para fortalecer la cultura y maximizar el compromiso por medio de la memorabilidad y la humanización.',
     'We start from real stories… lived experiences of real people that reveal the essence of an organization, creating empathy and closeness to strengthen its culture and maximize commitment through memorability and humanization.'),
    ('<strong>Memorabilidad</strong><p>Las historias no se olvidan, mientras que las listas de características sí. Cuando una narrativa emociona e inspira, esta se comparte y se recuerda, posicionando así a la marca y amplificando el alcance.</p><em>Las historias abren puertas que los datos no saben encontrar.</em>',
     "<strong>Memorability</strong><p>Stories stay with us, while lists of features are forgotten. When a narrative moves and inspires people, it gets shared and remembered, which positions the brand and extends its reach.</p><em>Stories open doors that data can't find.</em>"),
    ('<strong>Humanización</strong><p>Narrativas bien contadas que comparten un propósito mayor, valores que defienden y desafíos superados, hacen que una organización se sienta más cercana, abonando a la preferencia del público meta.</p><em>Las historias le ponen rostro a los números y alma a los hechos.</em>',
     '<strong>Humanization</strong><p>Well-told narratives that share a higher purpose, the values an organization stands for and the challenges it has overcome make it feel closer, building preference among its target audience.</p><em>Stories put a face on the numbers and a soul into the facts.</em>'),
    ('<h2>¿Qué y cómo lo hacemos?</h2>', '<h2>What we do and how</h2>'),
    ('<p>Diseñamos experiencias narrativas para:</p>', '<p>We design narrative experiences to:</p>'),
    ('<li>Transformar propósito, valores e historias reales en comunicación estratégica.</li>', '<li>Turn purpose, values and real stories into strategic communication.</li>'),
    ('<li>Generar cercanía y conexión profunda con públicos internos y externos.</li>', '<li>Build closeness and deep connection with internal and external audiences.</li>'),
    ('<li>Hacer visible la dimensión humana de empresas, marcas e instituciones.</li>', '<li>Make the human side of companies, brands and institutions visible.</li>'),
    ('<li>Fortalecer confianza, afinidad y sentido de pertenencia hacia la organización.</li>', '<li>Strengthen trust, affinity and a sense of belonging toward the organization.</li>'),
    ('<li>Impulsar la preferencia por productos, servicios e iniciativas.</li>', '<li>Drive preference for products, services and initiatives.</li>'),
    ('Mediante entrevistas a profundidad con distintos actores de las organizaciones, escuchamos, descubrimos y damos forma a narrativas con trascendencia y claridad estratégica, convirtiendo testimonios, trayectorias y experiencias en contenido que genera conexión.',
     'Through in-depth interviews with different people across each organization, we listen, discover and shape narratives with lasting significance and strategic clarity, turning testimonies, life paths and experiences into content that connects.'),
    ('<p>No se trata solo de contar historias, se trata de construir puentes entre lo que una organización es y lo que puede provocar en los demás.</p>', "<p>It's not just about telling stories. It's about building bridges between what an organization is and what it can spark in others.</p>"),
    ('<strong>Las historias construyen futuros</strong>', '<strong>Stories build futures</strong>'),
    ('<h2>¿Listo para darle voz a tu marca?</h2>', '<h2>Ready to give your brand a voice?</h2>'),
    ('Platiquemos sobre cómo construir narrativas que conecten a tu empresa, institución o marca con sus públicos. Déjanos tus datos y te contactamos.', "Let's talk about building narratives that connect your company, institution or brand with its audiences. Leave us your details and we'll get in touch."),
    ('Empresa o institución<input', 'Company or institution<input'),
    ('¿Cómo podemos ayudarte?<textarea', 'How can we help?<textarea'),
    ('type="submit">Enviar</button>', 'type="submit">Send</button>'),
    ('"Hola, me interesa saber más sobre Efecto Inspiración Empresa."', "\"Hello, I'd like to learn more about Efecto Inspiración Empresa.\""),
    ('>Escríbenos por WhatsApp</a>', '>Message us on WhatsApp</a>'),
    ('"Nuevo contacto desde Empresa · Efecto Inspiración"', '"[EN] New business inquiry · Efecto Inspiración"'),
],
"jessica/index.html": [
    ('content="Página biográfica de una comunicadora y autora mexicana, con su foto, su semblanza, libros, reconocimientos y estudios, y enlaces a su podcast y libros."',
     'content="English biography page of a Mexican communicator and author, with her photo, biography, books, awards, education, a section to request talks, and links to her podcast and books."'),
    ('Jessica Garza, creadora del podcast Efecto Inspiración, autora y conferencista.', 'Jessica Garza, creator of the Efecto Inspiración podcast, author and speaker.'),
    ('alt="Jessica Garza con un micrófono"', 'alt="Jessica Garza holding a microphone"'),
    ('<p class="kicker dark">Quién es Jessica</p>', '<p class="kicker dark">About Jessica</p>'),
    ('<p>Jessica es esposa y madre de tres. Es una apasionada de la acción comunitaria y el liderazgo, y cree firmemente que la participación ciudadana es el vehículo del cambio.</p>',
     '<p>Jessica is a wife and a mother of three. She is passionate about community action and leadership, and firmly believes that civic participation is the driving force for change.</p>'),
    ('<p>Su amplia experiencia en el ramo educativo, social y en los medios de comunicación le ha desarrollado una gran habilidad para relacionarse con los demás e inspirarlos a la acción. Ha sido conferencista en eventos nacionales e internacionales, así como consejera de distintas organizaciones.</p>',
     '<p>Her broad experience in education, social work and the media has given her a great ability to connect with others and inspire them to act. She has spoken at national and international events and has served as an advisor to various organizations.</p>'),
    ('<p>Es la creadora del podcast Efecto Inspiración, un espacio de diálogo que visibiliza cientos de testimonios que llegan a más de 40 países.</p>',
     '<p>She is the creator of the Efecto Inspiración podcast, a space for conversation that shares hundreds of testimonies with listeners in more than 40 countries.</p>'),
    ('<dt>Libros</dt><dd>«¡Atrévete!» y «Efecto Inspiración. El poder de tu historia»</dd>', '<dt>Books</dt><dd>«¡Atrévete!» and «Efecto Inspiración. El poder de tu historia»</dd>'),
    ('<dt>Reconocimientos</dt><dd>Honoring the Change Makers Award, Premio Estatal de la Juventud y Reconocimiento Borrego de Oro a la Trayectoria</dd>',
     '<dt>Awards</dt><dd>Honoring the Change Makers Award, Premio Estatal de la Juventud (State Youth Award) and Reconocimiento Borrego de Oro a la Trayectoria (Golden Ram lifetime achievement award)</dd>'),
    ('<dt>Estudios</dt><dd>Lic. en Mercadotecnia por el Tecnológico de Monterrey y maestría en Dirección de Comunicación y Relaciones Públicas por la Escuela de Administración de Empresas de España, en conjunto con la Universidad de Barcelona</dd>',
     "<dt>Education</dt><dd>Bachelor's degree in Marketing from Tecnológico de Monterrey, and a master's degree in Communication Management and Public Relations from the Escuela de Administración de Empresas in Spain, together with the University of Barcelona</dd>"),
    ('alt="Jessica Garza dando una conferencia en un auditorio"', 'alt="Jessica Garza giving a talk in an auditorium"'),
    ('alt="Jessica Garza en el escenario durante una conferencia"', 'alt="Jessica Garza on stage during a talk"'),
    ('alt="Jessica Garza hablando sentada en un evento"', 'alt="Jessica Garza speaking, seated, at an event"'),
    ('alt="Jessica Garza conversando con micrófono en un evento"', 'alt="Jessica Garza speaking with a microphone at an event"'),
    ('<p class="kicker">Conferencias</p>', '<p class="kicker">Speaking</p>'),
    ('<h2>¿Te gustaría que Jessica dé una conferencia en tu organización?</h2>', '<h2>Would you like Jessica to speak at your organization?</h2>'),
    ('<p>Jessica ha sido conferencista en eventos nacionales e internacionales. En cada escenario lleva inspiración que mueve a la acción.</p>',
     '<p>Jessica has spoken at national and international events. On every stage, she brings inspiration that moves people to act.</p>'),
    ('<p>En su conferencia «El poder de tu historia» comparte la misma idea de su libro: todos tenemos una historia poderosa, capaz de inspirar y transformar a quienes nos rodean.</p>',
     '<p>In her talk «El poder de tu historia» (The Power of Your Story), she shares the same idea as her book: we all have a powerful story, one that can inspire and transform the people around us.</p>'),
    ('alt="Jessica Garza con su libro «Efecto Inspiración. El poder de tu historia»"', 'alt="Jessica Garza holding her book «Efecto Inspiración. El poder de tu historia»"'),
    ('>Solicitar una conferencia</a>', '>Request a talk</a>'),
    ('Organización o evento<input', 'Organization or event<input'),
    ('Fecha y lugar tentativos <span', 'Tentative date and place <span'),
    ('Cuéntanos del evento<textarea', 'Tell us about the event<textarea'),
    ('>Enviar solicitud</button>', '>Send request</button>'),
    ('<h2>Su trabajo</h2>', '<h2>Her work</h2>'),
    ('<span>Escucha sus conversaciones.</span>', '<span>Listen to her conversations.</span>'),
    ('<strong>Sus libros</strong>', '<strong>Her books</strong>'),
    ('<span>Narrativas que conectan.</span>', '<span>Narratives that connect.</span>'),
    ('"Solicitud de conferencia · Efecto Inspiración"', '"[EN] Speaking request · Efecto Inspiración"'),
],
}

ASSET = re.compile(r'((?:src|href|poster)=")((?:\.\./)*)(assets/|styles\.css|config\.js|site\.js|app\.js|hub\.js|data/)')


def switch(lang, es_url, en_url):
    if lang == "es":
        return (f'<div class="lang-switch" role="navigation" aria-label="Idioma"><span aria-current="true">ES</span>'
                f'<a href="{en_url}" hreflang="en" lang="en">EN</a></div>')
    return (f'<div class="lang-switch" role="navigation" aria-label="Language"><a href="{es_url}" hreflang="es" lang="es">ES</a>'
            f'<span aria-current="true">EN</span></div>')


def alternates(es_url, en_url):
    return (f'<link rel="alternate" hreflang="es" href="{SITE}{es_url}">\n'
            f'<link rel="alternate" hreflang="en" href="{SITE}{en_url}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{SITE}{es_url}">')


def prepare_es(path, es_url, en_url):
    """Pone el selector ES / EN y los hreflang en la página en español (sin duplicar)."""
    s = path.read_text(encoding="utf-8")
    s = re.sub(r'<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n', "", s)
    canon = f'<link rel="canonical" href="{SITE}{es_url}">'
    assert canon in s, (path, "canonical")
    s = s.replace(canon, canon + "\n" + alternates(es_url, en_url), 1)
    s = re.sub(r'\n[ \t]*<div class="lang-switch"[^\n]*?</div>', "", s)
    assert s.count("</nav>") == 1, (path, "nav")
    s = s.replace("</nav>", "</nav>\n    " + switch("es", es_url, en_url), 1)
    path.write_text(s, encoding="utf-8")
    return s


def build():
    problems = []
    for src, es_url in ROUTES.items():
        en_url = "/en" + es_url
        s = prepare_es(ROOT / src, es_url, en_url)
        for a, b in PAGES.get(src, []) + COMMON:
            if a not in s:
                if (a, b) in COMMON:
                    continue
                problems.append(f"{src}: no encontré «{a[:70]}»")
                continue
            s = s.replace(a, b)
        s = s.replace(switch("es", es_url, en_url), switch("en", es_url, en_url))
        s = s.replace(f'<link rel="canonical" href="{SITE}{es_url}">', f'<link rel="canonical" href="{SITE}{en_url}">')
        s = s.replace(f'<meta property="og:url" content="{SITE}{es_url}">', f'<meta property="og:url" content="{SITE}{en_url}">')
        s = ASSET.sub(lambda m: m.group(1) + "../" + m.group(2) + m.group(3), s)
        s = s.replace('window.SITE_ROOT="../";', 'window.SITE_ROOT="../../";')
        out = ROOT / "en" / src
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(s, encoding="utf-8")
    if problems:
        print("\n".join(problems))
        sys.exit(1)
    print("Listo: páginas en inglés en en/")


if __name__ == "__main__":
    build()
