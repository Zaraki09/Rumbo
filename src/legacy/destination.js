const data = {
  japon: {
    name: "Japón",
    country: "JAPÓN · ASIA ORIENTAL",
    image: "assets/japan-tokyo.png",
    intro: "Templos y jardines históricos conviven con los neones de Tokio, la cocina regional y una red ferroviaria que facilita recorrer el país.",
    season: "Marzo — mayo / octubre — noviembre",
    duration: "10 — 14 días",
    style: "Cultura, ciudades y gastronomía",
    tip: "Combina Tokio, Kioto y Osaka en tren; reserva con antelación los alojamientos durante la temporada de sakura y el otoño.",
    places: [["Tokio", "Barrios, mercados, museos y una escena gastronómica muy variada."], ["Kioto", "Templos, santuarios, jardines y calles históricas."], ["Osaka", "Castillo, vida nocturna y especialidades como takoyaki y okonomiyaki."]],
  },
  italia: {
    name: "Italia",
    country: "ITALIA · EUROPA",
    image: "assets/italy-rome.png",
    intro: "Ruinas romanas, arte renacentista, pueblos costeros y una cocina que cambia de región en región permiten combinar ciudades y paisajes.",
    season: "Abril — junio / septiembre — octubre",
    duration: "7 — 14 días",
    style: "Cultura, gastronomía y costa",
    tip: "Elige una región por viaje o enlaza ciudades en tren; en verano, reserva con tiempo alojamientos y entradas.",
    places: [["Roma", "El Coliseo, el Foro, plazas históricas y barrios llenos de vida."], ["Venecia", "Canales, palacios y plazas para recorrer a pie o en vaporetto."], ["Florencia", "Arte renacentista, mercados y acceso a los pueblos de la Toscana."]],
  },
  marruecos: {
    name: "Marruecos",
    country: "MARRUECOS · NORTE DE ÁFRICA",
    image: "assets/morocco-marrakech.png",
    intro: "Medinas históricas, mercados, arquitectura artesanal y rutas que conectan el Atlas, el desierto y la costa atlántica.",
    season: "Marzo — mayo / septiembre — noviembre",
    duration: "7 — 10 días",
    style: "Cultura, mercados y naturaleza",
    tip: "Reserva varias noches por ciudad y comprueba los tiempos de carretera antes de enlazar regiones distantes.",
    places: [["Marrakech", "La medina, los zocos, el Jardín Majorelle y terrazas con vistas al Atlas."], ["Fez", "Una medina medieval, talleres artesanos y arquitectura histórica."], ["Chefchaouen", "Calles azules en las montañas del Rif y rutas por el norte marroquí."]],
  },
  francia: {
    name: "Francia",
    country: "EUROPA OCCIDENTAL · EUROPA",
    image: "assets/france-paris.png",
    intro:
      "De los bulevares de París al Mediterráneo de Niza, Francia reúne ciudades que se descubren a pie, con tiempo y curiosidad.",
    season: "Abril — junio / septiembre — octubre",
    duration: "5 — 10 días",
    style: "Cultura, costa y gastronomía",
    tip: "Combina una gran ciudad con la costa: el tren conecta París, Marsella y Niza de forma cómoda y convierte el trayecto en parte del viaje.",
    places: [
      [
        "París",
        "Museos, cafés y barrios históricos para descubrir la ciudad más icónica de Francia a tu propio ritmo.",
      ],
      ["Marsella", "Un puerto mediterráneo vibrante entre calas, mercados y cultura provenzal."],
      [
        "Niza",
        "El azul de la Costa Azul, paseos junto al mar y la elegancia relajada del sur francés.",
      ],
    ],
  },
  kioto: {
    name: "Kioto",
    country: "JAPÓN · ASIA",
    image: "assets/kioto.png",
    intro:
      "Entre templos silenciosos, jardines precisos y callejones de madera, Kioto revela el Japón más íntimo.",
    season: "Marzo — mayo / octubre — noviembre",
    duration: "3 — 5 días",
    style: "Cultura y gastronomía",
    tip: "Empieza temprano: los templos y los senderos más populares muestran otra cara cuando aún no han llegado las multitudes.",
    places: [
      [
        "Fushimi Inari",
        "Camina bajo miles de torii vermellones hasta encontrar miradores tranquilos sobre la ciudad.",
      ],
      [
        "Kiyomizu-dera",
        "Un templo suspendido sobre la ladera, especialmente mágico con los arces de otoño.",
      ],
      [
        "Arashiyama",
        "Bosque de bambú, río Katsura y pequeños templos a los pies de las montañas.",
      ],
    ],
  },
  dolomitas: {
    name: "Dolomitas",
    country: "ITALIA · EUROPA",
    image: "assets/dolomitas.png",
    intro:
      "Picos de piedra clara, lagos glaciares y senderos que hacen que cualquier pausa parezca una postal.",
    season: "Junio — septiembre",
    duration: "4 — 7 días",
    style: "Naturaleza y aventura",
    tip: "Alquila coche: las rutas panorámicas y los refugios de montaña son parte esencial de la experiencia.",
    places: [
      [
        "Lago di Braies",
        "Agua esmeralda y un anfiteatro de picos que se refleja al amanecer.",
      ],
      [
        "Tre Cime di Lavaredo",
        "La caminata emblemática entre tres agujas rocosas monumentales.",
      ],
      [
        "Val Gardena",
        "Pueblos alpinos, teleféricos y acceso a panorámicas inolvidables.",
      ],
    ],
  },
  marrakech: {
    name: "Marrakech",
    country: "MARRUECOS · NORTE DE ÁFRICA",
    image: "assets/marrakech.png",
    intro:
      "Una ciudad de patios secretos, especias, azoteas y una energía que convierte cada paseo en descubrimiento.",
    season: "Marzo — mayo / octubre — noviembre",
    duration: "3 — 4 días",
    style: "Cultura y diseño",
    tip: "Reserva una tarde sin itinerario para perderte por la medina; es la forma más bonita de encontrar sus pequeños tesoros.",
    places: [
      [
        "Jemaa el-Fna",
        "La plaza que late al caer la tarde entre puestos, aromas y narradores.",
      ],
      [
        "Jardín Majorelle",
        "Un oasis azul intenso y vegetación exuberante en pleno corazón urbano.",
      ],
      [
        "Palacio de Bahía",
        "Mosaicos, madera tallada y patios que muestran el esplendor marroquí.",
      ],
    ],
  },
  amalfi: {
    name: "Amalfi",
    country: "ITALIA · EUROPA",
    image: "assets/amalfi.png",
    intro:
      "Pueblos de colores que se asoman al mar, limoneros y carreteras que doblan cada curva con una vista nueva.",
    season: "Mayo — junio / septiembre",
    duration: "3 — 5 días",
    style: "Costa y gastronomía",
    tip: "Explora por ferry: es más relajado que conducir y ofrece las mejores vistas de la costa desde el agua.",
    places: [
      [
        "Positano",
        "Escaleras, fachadas pastel y pequeñas playas escondidas bajo los acantilados.",
      ],
      [
        "Ravello",
        "Jardines en altura, villas históricas y panorámicas sobre el Tirreno.",
      ],
      [
        "Sendero de los Dioses",
        "Una ruta espectacular suspendida entre las montañas y el mar.",
      ],
    ],
  },
};
const key = new URLSearchParams(location.search).get("lugar") || "kioto";
const d = data[key] || data.kioto;
document.title = `${d.name} · Guía RUMBO`;
document.documentElement.style.setProperty("--image", `url("${d.image}")`);
["name", "country", "intro", "season", "duration", "style", "tip"].forEach(
  (id) => (document.querySelector(`#${id}`).textContent = d[id]),
);
document.querySelector("#places").innerHTML = d.places
  .map(
    (p, i) =>
      `<article class="place"><span>0${i + 1} — IMPRESCINDIBLE</span><h3>${p[0]}</h3><p>${p[1]}</p></article>`,
  )
  .join("");
document.querySelector("#year").textContent = new Date().getFullYear();
