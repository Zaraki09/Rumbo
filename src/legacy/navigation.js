(() => {
  const destinations = [
    ["francia", "París", "FRANCIA", "assets/france-paris.png"],
    ["kioto", "Kioto", "JAPÓN", "assets/kioto.png"],
    ["dolomitas", "Dolomitas", "ITALIA", "assets/dolomitas.png"],
    ["marrakech", "Marrakech", "MARRUECOS", "assets/marrakech.png"],
    ["amalfi", "Amalfi", "ITALIA", "assets/amalfi.png"],
  ];
  const destinationsDropdown = document.querySelector("#destinationsDropdown");
  if (destinationsDropdown) {
    destinationsDropdown.innerHTML = destinations.map(([id, name, country, image]) =>
      `<a role="menuitem" href="destino.html?lugar=${id}"><img src="${image}" alt="" /><span><small>${country}</small>${name}</span><b aria-hidden="true">→</b></a>`,
    ).join("");
  }

  const ids = (() => {
    try { return JSON.parse(localStorage.getItem("rumbo-favorites")) || []; }
    catch { return []; }
  })();
  const count = document.querySelector("#favoritesCount");
  if (count) {
    count.textContent = ids.length;
    count.setAttribute("aria-label", `${ids.length} favoritos`);
  }
  const favoritesDropdown = document.querySelector("#favoritesDropdown");
  if (favoritesDropdown) {
    const saved = destinations.filter(([id]) => ids.includes(id));
    favoritesDropdown.innerHTML = saved.length
      ? saved.map(([id, name, country, image]) => `<a role="menuitem" href="destino.html?lugar=${id}"><img src="${image}" alt="" /><span><small>${country}</small>${name}</span><b aria-hidden="true">→</b></a>`).join("")
      : `<p>No tienes favoritos todavía.</p><a class="favorites-all" role="menuitem" href="index.html#destinos">Explorar destinos <b aria-hidden="true">→</b></a>`;
  }

  if (!document.querySelector(".about-page")) {
    const button = document.querySelector("#menuBtn");
    const menu = document.querySelector("#menu");
    if (button && menu) {
      button.addEventListener("click", () => {
        const open = menu.classList.toggle("open");
        button.setAttribute("aria-expanded", String(open));
        button.setAttribute("aria-label", open ? "Cerrar men\\u00fa" : "Abrir men\\u00fa");
      });
      menu.addEventListener("click", (event) => {
        if (!event.target.closest("a")) return;
        menu.classList.remove("open");
        button.setAttribute("aria-expanded", "false");
      });
    }
  }
})();
