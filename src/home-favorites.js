import { getCurrentSession, listenToAuth } from "./lib/auth.js";
import { destinations } from "./lib/catalog.js";
import { loadFavorites, toggleFavorite } from "./lib/favoriteService.js";

const showFavoriteMessage = (message) => {
  let toast = document.querySelector("#favoriteNotice");
  if (!toast) {
    toast = document.createElement("p");
    toast.id = "favoriteNotice";
    toast.className = "favorite-notice";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showFavoriteMessage.timer);
  showFavoriteMessage.timer = window.setTimeout(() => { toast.hidden = true; }, 4200);
};

let favoriteIds = [];
function render(ids) {
  favoriteIds = ids;
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    const active = ids.includes(button.dataset.favorite);
    button.setAttribute("aria-pressed", String(active));
    button.classList.toggle("is-saved", active);
    const item = destinations.find((destination) => destination.id === button.dataset.favorite);
    if (item) button.setAttribute("aria-label", `${active ? "Quitar" : "Añadir"} ${item.name} ${active ? "de favoritos" : "a favoritos"}`);
  });
}

document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (button.disabled) return;
  button.disabled = true;
  try { render(await toggleFavorite(button.dataset.favorite)); }
  catch { showFavoriteMessage("No se pudo guardar el destino. Comprueba la conexión con Supabase y que la migración esté aplicada."); }
  finally { button.disabled = false; }
}, true);

const refresh = async (userId) => {
  try { render(await loadFavorites(userId)); }
  catch { showFavoriteMessage("No se pudo cargar la lista de favoritos. Revisa la conexión con Supabase."); }
};
window.addEventListener("rumbo:map-selection", () => render(favoriteIds));
window.addEventListener("rumbo:favorites-change", (event) => render(event.detail?.ids || []));
listenToAuth((_event, session) => { void refresh(session?.user?.id || null); });
getCurrentSession().then((session) => refresh(session?.user?.id || null)).catch(() => refresh(null));
