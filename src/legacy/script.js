(() => {
  const destinations = [
    {
      id: "francia",
      name: "Francia",
      country: "Francia",
      category: "europa",
      label: "Europa",
      description: "París, Marsella y Niza: cultura, costa y ciudades llenas de luz.",
      image: "assets/france-paris.png",
    },
    {
      id: "kioto",
      name: "Kioto",
      country: "Japón",
      category: "asia",
      label: "Asia",
      description: "Templos, jardines y tradición en el Japón más íntimo.",
      image: "assets/kioto.png",
    },
    {
      id: "dolomitas",
      name: "Dolomitas",
      country: "Italia",
      category: "europa",
      label: "Europa",
      description: "Picos luminosos y rutas inolvidables entre lagos alpinos.",
      image: "assets/dolomitas.png",
    },
    {
      id: "marrakech",
      name: "Marrakech",
      country: "Marruecos",
      category: "europa",
      label: "Europa",
      description:
        "Color, patios secretos y sabores que despiertan los sentidos.",
      image: "assets/marrakech.png",
    },
    {
      id: "amalfi",
      name: "Amalfi",
      country: "Italia",
      category: "europa",
      label: "Europa",
      description: "Costa mediterránea, limoneros y pueblos frente al mar.",
      image: "assets/amalfi.png",
    },
  ];
  const countries = [
    { id: "japon", name: "Japón", continent: "asia", label: "Asia", destinationIds: ["kioto"] },
    { id: "italia", name: "Italia", continent: "europa", label: "Europa", destinationIds: ["dolomitas", "amalfi"] },
    { id: "marruecos", name: "Marruecos", continent: "africa", label: "África", destinationIds: ["marrakech"] },
    { id: "francia", name: "Francia", continent: "europa", label: "Europa", destinationIds: [] },
  ];
  const storageKey = "rumbo-favorites";
  const cookieKey = "rumbo-cookie-preferences";
  const grid = document.querySelector("#destinationsGrid");
  const favoritesGrid = document.querySelector("#favoritesGrid");
  const emptyFavorites = document.querySelector("#emptyFavorites");
  const search = document.querySelector("#destinationSearch");
  const filters = document.querySelector("#filters");
  const noResults = document.querySelector("#noResults");
  const resultsStatus = document.querySelector("#resultsStatus");
  let activeFilter = "all";

  const getFavorites = () => {
    try {
      const values = JSON.parse(localStorage.getItem(storageKey)) || [];
      const migrated = values.map((value) =>
        value === "maldivas" ? "francia" : value,
      );
      if (migrated.join("|") !== values.join("|")) setFavorites(migrated);
      return migrated;
    } catch {
      return [];
    }
  };
  const setFavorites = (values) =>
    localStorage.setItem(storageKey, JSON.stringify([...new Set(values)]));
  const escapeHTML = (value) =>
    value.replace(
      /[&<>'"]/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[char],
    );
  function card(destination) {
    const isFavorite = getFavorites().includes(destination.id);
    return `<article class="destination-card" style="--image:url('${destination.image}')"><button class="favorite-button" type="button" data-favorite="${destination.id}" aria-label="${isFavorite ? "Quitar" : "Añadir"} ${escapeHTML(destination.name)} ${isFavorite ? "de favoritos" : "a favoritos"}" aria-pressed="${isFavorite}">♥</button><small>${destination.label.toUpperCase()} · ${escapeHTML(destination.country.toUpperCase())}</small><h3>${escapeHTML(destination.name)}</h3><p>${escapeHTML(destination.description)}</p><a class="button" href="destino.html?lugar=${encodeURIComponent(destination.id)}">Ver destino →</a></article>`;
  }
  function renderDestinations() {
    const term = search.value.trim().toLocaleLowerCase("es");
    const cards = [...grid.querySelectorAll("[data-country]")];
    const visibleCards = cards.filter((countryCard) => {
      const country = countries.find((item) => item.id === countryCard.dataset.country);
      if (!country) return false;
      const matchesCategory =
        activeFilter === "all" ||
        countryCard.dataset.category === activeFilter;
      const searchableText =
        `${country.name} ${country.continent} ${country.label}`.toLocaleLowerCase(
          "es",
        );
      return matchesCategory && searchableText.includes(term);
    });
    cards.forEach((destinationCard) => {
      destinationCard.hidden = !visibleCards.includes(destinationCard);
    });
    noResults.hidden = visibleCards.length !== 0;
    resultsStatus.textContent = visibleCards.length
      ? ""
      : "Sin países disponibles para esta selección";
  }
  function renderFavorites() {
    const favoriteIds = getFavorites();
    const favoriteDestinations = destinations.filter((d) =>
      favoriteIds.includes(d.id),
    );
    if (favoritesGrid) {
      favoritesGrid.innerHTML = favoriteDestinations.map(card).join("");
      emptyFavorites.hidden = favoriteDestinations.length > 0;
    }
    document
      .querySelectorAll("#destinationsGrid [data-favorite]")
      .forEach((button) => {
        const id = button.dataset.favorite;
        const isFavorite = favoriteIds.includes(id);
        button.setAttribute("aria-pressed", String(isFavorite));
        button.classList.toggle("is-saved", isFavorite);
        button.setAttribute(
          "aria-label",
          `${isFavorite ? "Quitar" : "Añadir"} ${button.closest(".destination-card").querySelector("h3").textContent} ${isFavorite ? "de favoritos" : "a favoritos"}`,
        );
      });
    const count = document.querySelector("#favoritesCount");
    count.textContent = favoriteIds.length;
    count.setAttribute("aria-label", `${favoriteIds.length} favoritos`);
    renderFavoritesDropdown(favoriteDestinations);
  }
  function renderFavoritesDropdown(favoriteDestinations) {
    const dropdown = document.querySelector("#favoritesDropdown");
    if (!dropdown) return;
    dropdown.innerHTML = favoriteDestinations.length
      ? favoriteDestinations
          .map(
            (destination) =>
              `<a role="menuitem" href="destino.html?lugar=${encodeURIComponent(destination.id)}"><img src="${destination.image}" alt="" /><span><small>${destination.label}</small>${escapeHTML(destination.name)}</span><b aria-hidden="true">→</b></a>`,
          )
          .join("")
      : `<p>No tienes favoritos todavía.</p><a class="favorites-all" role="menuitem" href="#destinos">Explorar países <b aria-hidden="true">→</b></a>`;
  }
  function refresh() {
    renderDestinations();
    renderFavorites();
    renderDestinationsDropdown();
  }
  function renderDestinationsDropdown() {
    const dropdown = document.querySelector("#destinationsDropdown");
    if (!dropdown) return;
    dropdown.innerHTML = destinations
      .map(
        (destination) =>
          `<a role="menuitem" href="destino.html?lugar=${encodeURIComponent(destination.id)}"><img src="${destination.image}" alt="" /><span><small>${destination.country.toUpperCase()}</small>${escapeHTML(destination.name)}</span><b aria-hidden="true">→</b></a>`,
      )
      .join("");
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const id = button.dataset.favorite;
    const favorites = getFavorites();
    const isFavorite = favorites.includes(id);
    const nextFavorites = isFavorite
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(nextFavorites);
    button.setAttribute("aria-pressed", String(!isFavorite));
    button.classList.toggle("is-saved", !isFavorite);
    button.setAttribute(
      "aria-label",
      `${isFavorite ? "Añadir" : "Quitar"} ${button.closest(".destination-card").querySelector("h3").textContent} ${isFavorite ? "a favoritos" : "de favoritos"}`,
    );
    const count = document.querySelector("#favoritesCount");
    count.textContent = nextFavorites.length;
    count.setAttribute("aria-label", `${nextFavorites.length} favoritos`);
    refresh();
  });
  search.addEventListener("input", renderDestinations);
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter;
    filters
      .querySelectorAll("button")
      .forEach((item) => item.classList.toggle("active", item === button));
    renderDestinations();
  });
  const menuBtn = document.querySelector("#menuBtn");
  const menu = document.querySelector("#menu");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", (event) => {
    if (event.target.tagName === "A") {
      menu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  // Hero de países: las fichas reales siguen siendo los únicos enlaces internos.
  const heroCountries = [
    { id: "japon", title: "JAPÓN", eyebrow: "ASIA ORIENTAL · ISLAS DEL PACÍFICO", description: "Entre templos milenarios, neones de Tokio y cerezos en flor, Japón es un mundo donde tradición y futuro se encuentran.", image: "assets/kioto.png", cards: [{ label: "Kioto", image: "assets/japan-kyoto.png", destination: "kioto" }, { label: "Osaka", image: "assets/japan-osaka.png" }, { label: "Tokio", image: "assets/japan-tokyo.png" }] },
    { id: "italia", title: "ITALIA", eyebrow: "EUROPA DEL SUR · MEDITERRÁNEO", description: "Visita las ruinas de Roma, el arte de Florencia y los canales de Venecia, y disfruta de una gastronomía distinta en cada región.", image: "assets/amalfi.png", cards: [{ label: "Roma", image: "assets/italy-rome.png" }, { label: "Venecia", image: "assets/italy-venice.png" }, { label: "Florencia", image: "assets/italy-florence.png" }] },
    { id: "marruecos", title: "MARRUECOS", eyebrow: "NORTE DE ÁFRICA · ATLÁNTICO Y ATLAS", description: "Recorre las medinas y los zocos de Marrakech y Fez, prueba la cocina local y explora las montañas del Atlas o el Sáhara.", image: "assets/marrakech.png", cards: [{ label: "Marrakech", image: "assets/morocco-marrakech.png", destination: "marrakech" }, { label: "Fez", image: "assets/morocco-fez.png" }, { label: "Chefchaouen", image: "assets/morocco-chefchaouen.png" }] },
    { id: "francia", title: "FRANCIA", eyebrow: "EUROPA OCCIDENTAL · MEDITERRÁNEO", description: "Descubre los museos y monumentos de París, los pueblos históricos de Provenza y las playas de la Riviera francesa.", image: "assets/france-paris.png", cards: [{ label: "París", image: "assets/france-paris.png" }, { label: "Marsella", image: "assets/france-marseille.png" }, { label: "Niza", image: "assets/france-nice.png" }] },
  ];
  const hero = document.querySelector(".cinematic-hero");
  const heroBackground = document.querySelector("#heroBackgroundImage");
  const heroCurrent = document.querySelector("#heroCurrent");
  const heroTotal = document.querySelector("#heroTotal");
  const heroTitle = document.querySelector("#heroTitle");
  const heroEyebrow = document.querySelector("#heroEyebrow");
  const heroDescription = document.querySelector("#heroDescription");
  const heroExplore = document.querySelector("#heroExplore");
  const heroNext = document.querySelector("#heroNext");
  const heroCardImages = [document.querySelector("#heroCardMainImage"), document.querySelector("#heroCardTopImage"), document.querySelector("#heroCardBottomImage")];
  const heroCardLabels = [document.querySelector("#heroCardMainLabel"), document.querySelector("#heroCardTopLabel"), document.querySelector("#heroCardBottomLabel")];
  const heroCards = [...document.querySelectorAll(".hero-card:not(.hero-extra)")];
  let heroIndex = 0;
  if (heroTotal) heroTotal.textContent = String(heroCountries.length).padStart(2, "0");
  function setHero(index) {
    const item = heroCountries[index];
    if (!item || !hero) return;
    hero.classList.add("is-changing");
    window.setTimeout(() => {
      const nextBackground = new Image();
      nextBackground.onload = () => { heroBackground.src = nextBackground.src; };
      nextBackground.src = item.image;
      heroTitle.textContent = item.title;
      heroEyebrow.textContent = item.eyebrow;
      heroDescription.textContent = item.description;
      heroCurrent.textContent = String(index + 1).padStart(2, "0");
      const railProgress = `${(index / (heroCountries.length - 1)) * 100}%`;
      hero.style.setProperty("--rail-progress", railProgress);
      heroNext.style.top = railProgress;
      heroExplore.href =
        item.id === "francia" ? "destino.html?lugar=francia" : "#destinos";
      heroExplore.firstChild.textContent = "Explorar país ";
      item.cards.forEach((cardItem, cardIndex) => {
        const card = heroCards[cardIndex];
        const image = heroCardImages[cardIndex];
        const label = heroCardLabels[cardIndex];
        image.src = cardItem.image;
        image.alt = `${cardItem.label}, ${item.title}`;
        image.style.objectPosition = cardItem.position || "center center";
        label.textContent = cardItem.label;
        const destinationKey = cardItem.destination ||
          (item.id === "francia" ? "francia" : null);
        if (destinationKey) {
          card.href = `destino.html?lugar=${encodeURIComponent(destinationKey)}`;
          card.setAttribute("aria-label", `Descubrir ${cardItem.label}`);
          card.removeAttribute("aria-disabled");
        } else {
          card.href = "#destinos";
          card.setAttribute("aria-label", `Explorar ${item.title}`);
          card.setAttribute("aria-disabled", "true");
        }
      });
      hero.classList.remove("is-changing");
    }, 180);
  }
  heroNext?.addEventListener("click", () => {
    heroIndex = (heroIndex + 1) % heroCountries.length;
    setHero(heroIndex);
  });
  let wheelLocked = false;
  window.addEventListener("wheel", (event) => {
    if (!hero) return;
    const heroBounds = hero.getBoundingClientRect();
    const heroIsActive =
      heroBounds.top <= 8 && heroBounds.bottom >= window.innerHeight - 8;
    if (!heroIsActive) return;
    if (Math.abs(event.deltaY) < 14) return;
    // Consume todo el gesto (incluida la inercia del trackpad/rueda) durante
    // una transición para que no se desplace la página antes de tiempo.
    if (wheelLocked) {
      event.preventDefault();
      return;
    }
    const atFirst = heroIndex === 0;
    const atLast = heroIndex === heroCountries.length - 1;
    const goingDown = event.deltaY > 0;
    if ((goingDown && atLast) || (!goingDown && atFirst)) return;
    event.preventDefault();
    wheelLocked = true;
    heroIndex += goingDown ? 1 : -1;
    setHero(heroIndex);
    window.setTimeout(() => { wheelLocked = false; }, 800);
  }, { passive: false });
  let touchStartY = 0;
  hero?.addEventListener("touchstart", (event) => { touchStartY = event.touches[0].clientY; }, { passive: true });
  hero?.addEventListener("touchend", (event) => {
    const distance = touchStartY - event.changedTouches[0].clientY;
    if (Math.abs(distance) < 55 || wheelLocked) return;
    const goingDown = distance > 0;
    if ((goingDown && heroIndex === heroCountries.length - 1) || (!goingDown && heroIndex === 0)) return;
    wheelLocked = true;
    heroIndex += goingDown ? 1 : -1;
    setHero(heroIndex);
    window.setTimeout(() => { wheelLocked = false; }, 800);
  }, { passive: true });
  hero?.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key) || wheelLocked) return;
    const goingDown = event.key === "ArrowDown";
    if ((goingDown && heroIndex === heroCountries.length - 1) || (!goingDown && heroIndex === 0)) return;
    event.preventDefault();
    wheelLocked = true;
    heroIndex += goingDown ? 1 : -1;
    setHero(heroIndex);
    window.setTimeout(() => { wheelLocked = false; }, 800);
  });
  hero?.setAttribute("tabindex", "0");
  setHero(0);
  document.querySelector("#year").textContent = new Date().getFullYear();

  // RUMBO WORLD EXPLORER: local destination data + satellite tiles.
  const mapElement = document.querySelector("#worldMap");
  if (mapElement) {
    const mapStatus = document.querySelector("#worldMapStatus");
    const locations = [
      { name: "Kioto", aliases: ["Kyoto"], destinationId: "kioto", country: "Japón", code: "JP", lat: 35.0116, lng: 135.7681, image: "assets/japan-kyoto.png", description: "Templos, jardines y barrios históricos para descubrir el Japón tradicional.", href: "destino.html?lugar=kioto" },
      { name: "Osaka", country: "Japón", code: "JP", lat: 34.6937, lng: 135.5023, image: "assets/japan-osaka.png", description: "Comida callejera, neones y una energía urbana inconfundible.", href: "destino.html?lugar=japon" },
      { name: "Tokio", aliases: ["Tokyo"], country: "Japón", code: "JP", lat: 35.6762, lng: 139.6503, image: "assets/japan-tokyo.png", description: "Barrios, mercados y arquitectura contemporánea en una metrópolis inmensa.", href: "destino.html?lugar=japon" },
      { name: "Roma", aliases: ["Rome"], country: "Italia", code: "IT", lat: 41.9028, lng: 12.4964, image: "assets/italy-rome.png", description: "Ruinas antiguas, plazas monumentales y cocina romana en cada barrio.", href: "destino.html?lugar=italia" },
      { name: "Venecia", aliases: ["Venice"], country: "Italia", code: "IT", lat: 45.4408, lng: 12.3155, image: "assets/italy-venice.png", description: "Canales, palacios y plazas para recorrer a pie o en vaporetto.", href: "destino.html?lugar=italia" },
      { name: "Florencia", aliases: ["Florence"], country: "Italia", code: "IT", lat: 43.7696, lng: 11.2558, image: "assets/italy-florence.png", description: "Arte renacentista, arquitectura y mercados en el corazón de la Toscana.", href: "destino.html?lugar=italia" },
      { name: "Dolomitas", destinationId: "dolomitas", country: "Italia", code: "IT", lat: 46.4102, lng: 11.8440, image: "assets/dolomitas.png", description: "Rutas alpinas, lagos de montaña y pueblos entre grandes cumbres.", href: "destino.html?lugar=dolomitas" },
      { name: "Costa Amalfitana", aliases: ["Amalfi"], destinationId: "amalfi", country: "Italia", code: "IT", lat: 40.6281, lng: 14.4840, image: "assets/amalfi.png", description: "Pueblos costeros, calas y caminos panorámicos junto al Mediterráneo.", href: "destino.html?lugar=amalfi" },
      { name: "Marrakech", destinationId: "marrakech", country: "Marruecos", code: "MA", lat: 31.6295, lng: -7.9811, image: "assets/morocco-marrakech.png", description: "La medina, sus zocos, jardines y terrazas al pie del Atlas.", href: "destino.html?lugar=marrakech" },
      { name: "Fez", aliases: ["Fes"], country: "Marruecos", code: "MA", lat: 34.0181, lng: -5.0078, image: "assets/morocco-fez.png", description: "Una medina histórica, talleres artesanos y arquitectura medieval.", href: "destino.html?lugar=marruecos" },
      { name: "Chefchaouen", country: "Marruecos", code: "MA", lat: 35.1688, lng: -5.2636, image: "assets/morocco-chefchaouen.png", description: "Calles azules en las montañas del Rif y rutas por el norte marroquí.", href: "destino.html?lugar=marruecos" },
      { name: "París", aliases: ["Paris"], destinationId: "francia", country: "Francia", code: "FR", lat: 48.8566, lng: 2.3522, image: "assets/france-paris.png", description: "Museos, cafés, arquitectura y barrios históricos a orillas del Sena.", href: "destino.html?lugar=francia" },
      { name: "Marsella", aliases: ["Marseille"], destinationId: "francia", country: "Francia", code: "FR", lat: 43.2965, lng: 5.3698, image: "assets/france-marseille.png", description: "Un puerto mediterráneo, mercados y calas junto a la ciudad.", href: "destino.html?lugar=francia" },
      { name: "Niza", aliases: ["Nice"], destinationId: "francia", country: "Francia", code: "FR", lat: 43.7102, lng: 7.2620, image: "assets/france-nice.png", description: "Paseos junto al mar, casco antiguo y acceso a la Costa Azul.", href: "destino.html?lugar=francia" },
    ];
    const labelByCode = { JP: "Japón", IT: "Italia", MA: "Marruecos", FR: "Francia" };
    const mapSearch = document.querySelector("#worldSearch");
    const searchForm = document.querySelector("#worldSearchForm");
    const resultsElement = document.querySelector("#worldSearchResults");
    const listElement = document.querySelector("#worldDestinationList");
    const filterElement = document.querySelector("#worldCountryFilters");
    const countElement = document.querySelector("#worldDestinationCount");
    const detailCard = document.querySelector("#worldMapCard");
    const countryData = window.RUMBO_COUNTRY_CENTROIDS || [];
    const normalize = (value) => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
    const localizedCountries = countryData.map((item) => {
      let localized = item.name;
      try { localized = new Intl.DisplayNames(["es"], { type: "region" }).of(item.iso2) || item.name; } catch { /* use source label */ }
      if (item.iso2 === "XK") localized = "Kosovo";
      return { ...item, localized };
    });
    let activeCountry = "TODOS";
    let map;
    let worldBounds;
    let worldResetZoom = 2.7;
    let clusters;
    let selectedMarker = null;
    const markers = new Map();
    const setStatus = (message, isError = false) => {
      mapStatus.textContent = message;
      mapStatus.hidden = !message;
      mapStatus.classList.toggle("is-error", isError);
    };
    const resetWorldView = () => {
      if (map) map.flyTo([0, 0], worldResetZoom, { duration: 1.1 });
    };
    const focusCity = (place) => {
      const target = L.latLng(place.lat, place.lng);
      const targetZoom = Math.min(8, map.getMaxZoom());
      if (map.getZoom() >= targetZoom) map.panTo(target, { animate: true, duration: 1.1 });
      else map.flyTo(target, targetZoom, { duration: 1.1 });
    };
    const destinationsFor = (country) => locations.filter((item) => item.country === country);
    const clearSelectedLabel = () => {
      if (selectedMarker?.isTooltipOpen()) selectedMarker.closeTooltip();
      selectedMarker = null;
    };
    const showSelectedLabel = (place) => {
      const marker = markers.get(place.name);
      if (!marker) return;
      if (selectedMarker && selectedMarker !== marker) selectedMarker.closeTooltip();
      if (!marker.getTooltip()) {
        marker.bindTooltip(place.name, {
          permanent: true,
          direction: "top",
          offset: [0, -10],
          className: "world-city-label",
          opacity: 1,
        });
      }
      marker.openTooltip();
      selectedMarker = marker;
    };
    const showDetail = (place) => {
      document.querySelector("#worldMapCardImage").src = place.image;
      document.querySelector("#worldMapCardImage").alt = `${place.name}, ${place.country}`;
      document.querySelector("#worldMapCardCountry").textContent = place.country.toUpperCase();
      document.querySelector("#worldMapCardName").textContent = place.name;
      document.querySelector("#worldMapCardDescription").textContent = place.description;
      const link = document.querySelector("#worldMapCardLink");
      link.href = place.href;
      const favoriteButton = document.querySelector("#worldMapCardFavorite");
      favoriteButton.hidden = !place.destinationId;
      if (place.destinationId) favoriteButton.dataset.favorite = place.destinationId;
      window.dispatchEvent(new CustomEvent("rumbo:map-selection"));
      detailCard.hidden = false;
      showSelectedLabel(place);
    };
    const selectLocation = (place, fromCluster = false) => {
      const marker = markers.get(place.name);
      if (fromCluster && marker && clusters) {
        clusters.zoomToShowLayer(marker, () => {
          focusCity(place);
          showDetail(place);
        });
        return;
      }
      activeCountry = place.country;
      renderFilters();
      renderDestinations();
      focusCity(place);
      showDetail(place);
      setStatus(`${place.name} · ${place.country}`);
      window.setTimeout(() => setStatus(""), 2400);
    };
    const renderDestinations = () => {
      const visible = activeCountry === "TODOS" ? locations : destinationsFor(activeCountry);
      if (clusters && markers.size) {
        clusters.clearLayers();
        visible.forEach((place) => clusters.addLayer(markers.get(place.name)));
      }
      listElement.innerHTML = visible.map((place) => `<button class="world-destination-button" type="button" data-location="${escapeHTML(place.name)}"><img src="${escapeHTML(place.image)}" alt="" loading="lazy" /><span><b>${escapeHTML(place.name)}</b><small>${escapeHTML(place.country)}</small></span><em aria-hidden="true">↗</em></button>`).join("");
      countElement.textContent = `${visible.length} ${visible.length === 1 ? "lugar" : "lugares"}`;
    };
    const renderFilters = () => {
      const countries = ["TODOS", ...Object.keys(labelByCode).map((code) => labelByCode[code])];
      filterElement.innerHTML = countries.map((country) => `<button type="button" class="world-country-filter" data-country="${escapeHTML(country)}" aria-pressed="${activeCountry === country}">${country === "TODOS" ? "Todos" : escapeHTML(country)}</button>`).join("");
    };
    const focusCountry = (country) => {
      const places = destinationsFor(country);
      activeCountry = country;
      renderFilters();
      renderDestinations();
      if (places.length) {
        const bounds = L.latLngBounds(places.map((place) => [place.lat, place.lng]));
        map.flyToBounds(bounds, { padding: [55, 55], maxZoom: 6, duration: 1.1 });
        setStatus(`${places.length} destinos disponibles en ${country}`);
      } else {
        const centroid = localizedCountries.find((entry) => normalize(entry.localized) === normalize(country) || normalize(entry.name) === normalize(country));
        if (centroid) map.flyTo([centroid.lat, centroid.lng], 4.5, { duration: 1.1 });
        setStatus(`RUMBO aún no tiene destinos disponibles en ${country}.`, true);
      }
      detailCard.hidden = true;
      clearSelectedLabel();
      window.setTimeout(() => { if (!mapStatus.classList.contains("is-error")) setStatus(""); }, 3500);
    };
    const makeSearchResults = (term) => {
      const query = normalize(term);
      if (!query) { resultsElement.hidden = true; mapSearch.setAttribute("aria-expanded", "false"); return []; }
      const cities = locations.filter((place) => [place.name, place.country, ...(place.aliases || [])].some((value) => normalize(value).includes(query))).map((place) => ({ type: "city", title: place.name, subtitle: place.country, place }));
      const countries = localizedCountries.filter((country) => normalize(country.localized).includes(query) || normalize(country.name).includes(query)).slice(0, 7).map((country) => ({ type: "country", title: country.localized, subtitle: destinationsFor(labelByCode[country.iso2] || "").length ? "Destinos disponibles" : "Explorar en el mapa", country }));
      const results = [...cities, ...countries].slice(0, 8);
      resultsElement.innerHTML = results.length ? results.map((item, index) => `<button type="button" class="world-search-result" role="option" data-result-index="${index}"><span>${escapeHTML(item.title)}<small>${escapeHTML(item.subtitle)}</small></span><b aria-hidden="true">${item.type === "city" ? "↗" : "⌖"}</b></button>`).join("") : `<div class="world-search-empty">No encontramos ese país o ciudad. Prueba con otro nombre.</div>`;
      resultsElement.hidden = false;
      mapSearch.setAttribute("aria-expanded", "true");
      resultsElement._results = results;
      return results;
    };
    const chooseResult = (result) => {
      if (!result) return;
      resultsElement.hidden = true;
      mapSearch.setAttribute("aria-expanded", "false");
      mapSearch.value = result.title;
      if (result.type === "city") selectLocation(result.place);
      else focusCountry(labelByCode[result.country.iso2] || result.country.localized);
    };

    renderFilters();
    renderDestinations();
    document.querySelector("#worldZoomIn").addEventListener("click", () => map?.zoomIn());
    document.querySelector("#worldZoomOut").addEventListener("click", () => map?.zoomOut());
    document.querySelector("#worldMapReset").addEventListener("click", () => {
      activeCountry = "TODOS";
      renderFilters();
      renderDestinations();
      detailCard.hidden = true;
      clearSelectedLabel();
      resetWorldView();
      setStatus("");
    });
    document.querySelector("#worldMapCardClose").addEventListener("click", () => { detailCard.hidden = true; clearSelectedLabel(); });
    listElement.addEventListener("click", (event) => {
      const button = event.target.closest("[data-location]");
      if (button) {
        const place = locations.find((item) => item.name === button.dataset.location);
        if (place) selectLocation(place);
      }
    });
    filterElement.addEventListener("click", (event) => {
      const button = event.target.closest("[data-country]");
      if (!button) return;
      if (button.dataset.country === "TODOS") {
        activeCountry = "TODOS";
        renderFilters();
        renderDestinations();
        resetWorldView();
        setStatus("");
      } else focusCountry(button.dataset.country);
    });
    mapSearch.addEventListener("input", () => makeSearchResults(mapSearch.value));
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const results = makeSearchResults(mapSearch.value);
      if (results.length) chooseResult(results[0]);
    });
    resultsElement.addEventListener("click", (event) => {
      const button = event.target.closest("[data-result-index]");
      if (button) chooseResult(resultsElement._results?.[Number(button.dataset.resultIndex)]);
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".world-search" ) && !event.target.closest(".world-search-results")) {
        resultsElement.hidden = true;
        mapSearch.setAttribute("aria-expanded", "false");
      }
    });
    mapSearch.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { resultsElement.hidden = true; mapSearch.setAttribute("aria-expanded", "false"); }
      if (event.key === "ArrowDown" && !resultsElement.hidden) { event.preventDefault(); resultsElement.querySelector("button")?.focus(); }
    });

    if (!window.L || typeof L.markerClusterGroup !== "function") {
      setStatus("No se pudo cargar el mapa. Comprueba tu conexión y vuelve a cargar la página.", true);
    } else {
      worldBounds = L.latLngBounds([[-85.05112878, -180], [85.05112878, 180]]);
      map = L.map(mapElement, {
        zoomControl: false,
        worldCopyJump: false,
        minZoom: 0,
        maxZoom: 8,
        maxBounds: worldBounds,
        maxBoundsViscosity: 1,
        zoomSnap: 1,
        scrollWheelZoom: true,
        touchZoom: true,
        dragging: true,
        tap: true,
      });
      worldResetZoom = Math.ceil(map.getBoundsZoom(worldBounds, true));
      map.setMinZoom(worldResetZoom);
      map.setView([0, 0], worldResetZoom, { animate: false });
      const satelliteUrl = "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/2004-08-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg";
      const satelliteFallback = L.tileLayer(satelliteUrl, {
        minZoom: 0,
        maxNativeZoom: 2,
        maxZoom: 8,
        noWrap: true,
        keepBuffer: 5,
        updateWhenIdle: false,
        updateWhenZooming: false,
      });
      satelliteFallback.addTo(map);
      const satelliteLayer = L.tileLayer(satelliteUrl, {
        minZoom: 0,
        maxNativeZoom: 8,
        maxZoom: 8,
        noWrap: true,
        keepBuffer: 5,
        updateWhenIdle: false,
        updateWhenZooming: false,
        attribution: "Imágenes de <a href=\"https://earthdata.nasa.gov/data/instruments/gibs\" target=\"_blank\" rel=\"noopener noreferrer\">NASA GIBS (ESDIS)</a>; Blue Marble: Next Generation, NASA Earth Observatory.",
      });
      let tileErrorCount = 0;
      satelliteLayer.on("load", () => {
        tileErrorCount = 0;
        setStatus("");
      });
      satelliteLayer.on("tileerror", () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 5) setStatus("La cartografía no responde. Revisa la conexión e inténtalo de nuevo.", true);
      });
      satelliteLayer.addTo(map);
      clusters = L.markerClusterGroup({
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 54,
        iconCreateFunction: (cluster) => L.divIcon({ className: "world-cluster-icon", html: `<span>${cluster.getChildCount()}</span>`, iconSize: [42, 42], iconAnchor: [21, 21] }),
      });
      locations.forEach((place) => {
        const marker = L.marker([place.lat, place.lng], { title: `${place.name}, ${place.country}`, icon: L.divIcon({ className: "world-marker-icon", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }) });
        marker.on("click", () => selectLocation(place, true));
        markers.set(place.name, marker);
        clusters.addLayer(marker);
      });
      map.addLayer(clusters);
      renderDestinations();
      map.on("resize", () => {
        worldResetZoom = Math.ceil(map.getBoundsZoom(worldBounds, true));
        map.setMinZoom(worldResetZoom);
        if (map.getZoom() < worldResetZoom) map.setZoom(worldResetZoom, { animate: false });
        map.panInsideBounds(worldBounds, { animate: false });
      });
      window.setTimeout(() => map.invalidateSize(), 100);
    }
  }

  const banner = document.querySelector("#cookieBanner");
  const modal = document.querySelector("#cookieModal");
  const analytics = document.querySelector("#analyticsCookies");
  const readPrefs = () => {
    try {
      return JSON.parse(localStorage.getItem(cookieKey));
    } catch {
      return null;
    }
  };
  const savePrefs = (preferences) => {
    localStorage.setItem(
      cookieKey,
      JSON.stringify({ ...preferences, date: new Date().toISOString() }),
    );
    banner.hidden = true;
    modal.hidden = true;
  };
  const preferences = readPrefs();
  if (!preferences) banner.hidden = false;
  else analytics.checked = Boolean(preferences.analytics);
  document
    .querySelector("#cookieAccept")
    .addEventListener("click", () =>
      savePrefs({ necessary: true, analytics: true }),
    );
  document
    .querySelector("#cookieReject")
    .addEventListener("click", () =>
      savePrefs({ necessary: true, analytics: false }),
    );
  document.querySelector("#cookieConfigure").addEventListener("click", () => {
    banner.hidden = true;
    modal.hidden = false;
  });
  document.querySelector("#cookieSettings").addEventListener("click", () => {
    const saved = readPrefs();
    analytics.checked = Boolean(saved?.analytics);
    modal.hidden = false;
  });
  document.querySelector("#closeCookieModal").addEventListener("click", () => {
    modal.hidden = true;
    if (!readPrefs()) banner.hidden = false;
  });
  document
    .querySelector("#saveCookieSettings")
    .addEventListener("click", () =>
      savePrefs({ necessary: true, analytics: analytics.checked }),
    );
  refresh();
})();
