import { getCurrentSession, listenToAuth } from "./lib/auth.js";
import { destinations, escapeHTML } from "./lib/catalog.js";
import { loadFavorites, toggleFavorite } from "./lib/favoriteService.js";

const grid = document.querySelector("#favoritesGrid");
const empty = document.querySelector("#emptyFavorites");
const status = document.querySelector("#favoritesStatus");

function render(ids) {
  const saved = destinations.filter((item) => ids.includes(item.id));
  grid.innerHTML = saved.map((item) => `<article class="favorite-country" style="--image:url('${escapeHTML(item.image)}')"><button class="favorite-button is-saved" type="button" data-favorite="${item.id}" aria-label="Quitar ${escapeHTML(item.name)} de favoritos" aria-pressed="true">♥</button><div><small>${escapeHTML(item.country.toUpperCase())} · ${escapeHTML(item.label.toUpperCase())}</small><h2>${escapeHTML(item.name)}</h2><p>${escapeHTML(item.description)}</p><a class="button" href="destino.html?lugar=${encodeURIComponent(item.id)}">Explorar destino <span aria-hidden="true">→</span></a></div></article>`).join("");
  empty.hidden = saved.length > 0;
  if (status && saved.length) status.textContent = "";
}

async function refresh(userId) {
  try { render(await loadFavorites(userId)); }
  catch { if (status) { status.textContent = "No se pudieron cargar tus favoritos. Comprueba la conexión y que la migración de Supabase esté aplicada."; status.dataset.kind = "error"; } }
}

grid.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  button.disabled = true;
  try { render(await toggleFavorite(button.dataset.favorite)); }
  catch { if (status) { status.textContent = "No se pudo actualizar el favorito. Inicia sesión o revisa la conexión con Supabase."; status.dataset.kind = "error"; } }
  finally { button.disabled = false; }
});

listenToAuth((_event, session) => refresh(session?.user?.id || null));
getCurrentSession().then((session) => refresh(session?.user?.id || null)).catch(() => refresh(null));
