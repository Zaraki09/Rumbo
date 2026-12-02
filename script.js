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
        value === "maldivas" ? "francia" : value === "amalfi" ? "dolomitas" : value,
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
    { id: "japon", title: "JAPÓN", eyebrow: "ASIA ORIENTAL · ISLAS DEL PACÍFICO", description: "Tradición milenaria, ciudades de luz y paisajes que invitan a descubrir el mundo con otros ojos.", image: "assets/kioto.png", cards: [{ label: "Kioto", image: "assets/japan-kyoto.png", destination: "kioto" }, { label: "Osaka", image: "assets/japan-osaka.png" }, { label: "Tokio", image: "assets/japan-tokyo.png" }] },
    { id: "italia", title: "ITALIA", eyebrow: "EUROPA DEL SUR · MEDITERRÁNEO", description: "De las cimas alpinas a la costa luminosa: una colección de rutas hechas para saborear el camino.", image: "assets/amalfi.png", cards: [{ label: "Roma", image: "assets/italy-rome.png" }, { label: "Venecia", image: "assets/italy-venice.png" }, { label: "Florencia", image: "assets/italy-florence.png" }] },
    { id: "marruecos", title: "MARRUECOS", eyebrow: "NORTE DE ÁFRICA · ATLÁNTICO Y ATLAS", description: "Color, hospitalidad y horizontes cambiantes en un país que despierta todos los sentidos.", image: "assets/marrakech.png", cards: [{ label: "Marrakech", image: "assets/morocco-marrakech.png", destination: "marrakech" }, { label: "Fez", image: "assets/morocco-fez.png" }, { label: "Chefchaouen", image: "assets/morocco-chefchaouen.png" }] },
    { id: "francia", title: "FRANCIA", eyebrow: "EUROPA OCCIDENTAL · MEDITERRÁNEO", description: "Elegancia urbana, puertos llenos de vida y una costa luminosa para descubrir a otro ritmo.", image: "assets/hero-bora-bora.png", cards: [{ label: "París", image: "assets/france-paris.png" }, { label: "Marsella", image: "assets/france-marseille.png" }, { label: "Niza", image: "assets/france-nice.png" }] },
  ];
  const hero = document.querySelector(".cinematic-hero");
  const heroCurrent = document.querySelector("#heroCurrent");
  const heroTitle = document.querySelector("#heroTitle");
  const heroEyebrow = document.querySelector("#heroEyebrow");
  const heroDescription = document.querySelector("#heroDescription");
  const heroExplore = document.querySelector("#heroExplore");
  const heroNext = document.querySelector("#heroNext");
  const heroCardImages = [document.querySelector("#heroCardMainImage"), document.querySelector("#heroCardTopImage"), document.querySelector("#heroCardBottomImage")];
  const heroCardLabels = [document.querySelector("#heroCardMainLabel"), document.querySelector("#heroCardTopLabel"), document.querySelector("#heroCardBottomLabel")];
  const heroCards = [...document.querySelectorAll(".hero-card:not(.hero-extra)")];
  let heroIndex = 0;
  function setHero(index) {
    const item = heroCountries[index];
    if (!item || !hero) return;
    hero.classList.add("is-changing");
    window.setTimeout(() => {
      hero.style.setProperty("--hero-image", `url('${item.image}')`);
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
