import { getCurrentSession, listenToAuth } from "./lib/auth.js";
import { destinationById } from "./lib/catalog.js";
import { loadFavorites, toggleFavorite } from "./lib/favoriteService.js";

const id = new URLSearchParams(location.search).get("lugar");
const button = document.querySelector("#destinationFavorite");
const destination = destinationById.get(id);
if (button && destination) {
  button.dataset.favorite = destination.id;
  button.hidden = false;
  button.addEventListener("click", async () => {
    button.disabled = true;
    try { setState(await toggleFavorite(destination.id)); }
    catch { showState("No se pudo actualizar este favorito. Comprueba que Supabase esté configurado.", true); }
    finally { button.disabled = false; }
  });
  function setState(ids) {
    const active = ids.includes(destination.id);
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "♥ Guardado en favoritos" : "♡ Añadir a favoritos";
  }
  function showState(message, error = false) {
    const status = document.querySelector("#destinationFavoriteStatus");
    status.textContent = message;
    status.dataset.kind = error ? "error" : "success";
  }
  const refresh = (userId) => loadFavorites(userId).then(setState).catch(() => showState("No se pudo cargar el estado del favorito.", true));
  listenToAuth((_event, session) => { void refresh(session?.user?.id || null); });
  getCurrentSession().then((session) => refresh(session?.user?.id || null)).catch(() => refresh(null));
}
