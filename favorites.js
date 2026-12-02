(() => {
  const storageKey = "rumbo-favorites";
  const countries = [
    { id: "francia", name: "Francia", region: "Europa occidental", description: "París, Marsella y Niza: cultura, costa y ciudades llenas de luz.", image: "assets/france-paris.png", href: "destino.html?lugar=francia" },
    { id: "kioto", name: "Japón", region: "Asia oriental", description: "Kioto, Osaka y Tokio: tradición, ritmo urbano y paisajes inolvidables.", image: "assets/kioto.png", href: "destino.html?lugar=kioto" },
    { id: "dolomitas", name: "Italia", region: "Europa del sur", description: "Roma, Venecia y Florencia, con Dolomitas y Amalfi por descubrir.", image: "assets/dolomitas.png", href: "destino.html?lugar=dolomitas" },
    { id: "marrakech", name: "Marruecos", region: "Norte de África", description: "Marrakech, Fez y Chefchaouen para dejarse llevar por los sentidos.", image: "assets/marrakech.png", href: "destino.html?lugar=marrakech" },
  ];
  const getFavorites = () => {
    try {
      const values = JSON.parse(localStorage.getItem(storageKey)) || [];
      const migrated = values.map((value) => value === "maldivas" ? "francia" : value === "amalfi" ? "dolomitas" : value);
      if (migrated.join("|") !== values.join("|")) setFavorites(migrated);
      return migrated;
    }
    catch { return []; }
  };
  const setFavorites = (values) => localStorage.setItem(storageKey, JSON.stringify([...new Set(values)]));
  const grid = document.querySelector("#favoritesGrid");
  const empty = document.querySelector("#emptyFavorites");
  const count = document.querySelector("#favoritesCount");
  function render() {
    const ids = getFavorites();
    const saved = countries.filter((country) => ids.includes(country.id));
    count.textContent = ids.length;
    count.setAttribute("aria-label", `${ids.length} favoritos`);
    renderDropdown(saved);
    grid.innerHTML = saved.map((country) => `<article class="favorite-country" style="--image:url('${country.image}')"><button type="button" class="favorite-button is-saved" data-favorite="${country.id}" aria-label="Quitar ${country.name} de favoritos" aria-pressed="true">♥</button><div><small>${country.region.toUpperCase()}</small><h2>${country.name}</h2><p>${country.description}</p><a class="button" href="${country.href}">Explorar país <span aria-hidden="true">→</span></a></div></article>`).join("");
    empty.hidden = saved.length > 0;
  }
  function renderDropdown(saved) {
    const dropdown = document.querySelector("#favoritesDropdown");
    if (!dropdown) return;
    dropdown.innerHTML = saved.length
      ? saved.map((country) => `<a role="menuitem" href="${country.href}"><img src="${country.image}" alt="" /><span><small>${country.region.toUpperCase()}</small>${country.name}</span><b aria-hidden="true">→</b></a>`).join("")
      : `<p>No tienes favoritos todavía.</p><a class="favorites-all" role="menuitem" href="index.html#destinos">Explorar países <b aria-hidden="true">→</b></a>`;
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite]");
    if (!button) return;
    const id = button.dataset.favorite;
    setFavorites(getFavorites().filter((item) => item !== id));
    render();
  });
  const menuBtn = document.querySelector("#menuBtn");
  const menu = document.querySelector("#menu");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  render();
})();
