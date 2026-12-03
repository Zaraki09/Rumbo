import "./css/auth.css";
import { supabase } from "./lib/supabaseClient.js";
import { destinations, escapeHTML } from "./lib/catalog.js";
import { loadFavorites } from "./lib/favoriteService.js";
import { listenToAuth } from "./lib/auth.js";

const destinationDropdown = document.querySelector("#destinationsDropdown");
if (destinationDropdown) {
  destinationDropdown.innerHTML = destinations.map((item) => `<a role="menuitem" href="destino.html?lugar=${encodeURIComponent(item.id)}"><img src="${escapeHTML(item.image)}" alt="" /><span><small>${escapeHTML(item.country.toUpperCase())}</small>${escapeHTML(item.name)}</span><b aria-hidden="true">→</b></a>`).join("");
}

const favoritesCount = document.querySelector("#favoritesCount");
const favoritesDropdown = document.querySelector("#favoritesDropdown");
function renderFavorites(ids) {
  const known = ids.filter((id) => destinations.some((item) => item.id === id));
  if (favoritesCount) {
    favoritesCount.textContent = String(known.length);
    favoritesCount.setAttribute("aria-label", `${known.length} favoritos`);
  }
  if (!favoritesDropdown) return;
  const saved = destinations.filter((item) => known.includes(item.id));
  favoritesDropdown.innerHTML = saved.length
    ? saved.map((item) => `<a role="menuitem" href="destino.html?lugar=${encodeURIComponent(item.id)}"><img src="${escapeHTML(item.image)}" alt="" /><span><small>${escapeHTML(item.country.toUpperCase())}</small>${escapeHTML(item.name)}</span><b aria-hidden="true">→</b></a>`).join("")
    : `<p>No tienes favoritos todavía.</p><a class="favorites-all" role="menuitem" href="index.html#destinos">Explorar destinos <b aria-hidden="true">→</b></a>`;
}

const nav = document.querySelector("#menu");
let accountMenu = document.querySelector("#accountMenu");
let accountToggle = document.querySelector("#accountMenuToggle");
if (nav && !accountMenu) {
  const accountNav = document.createElement("div");
  accountNav.className = "account-nav";
  accountNav.innerHTML = `<button id="accountMenuToggle" class="header-login-button" type="button" aria-expanded="false" aria-controls="accountMenu">Inicia sesión</button><div id="accountMenu" class="account-dropdown" hidden><p data-account-email hidden></p><a role="menuitem" href="favoritos.html">Tus favoritos</a><a role="menuitem" href="mi-cuenta.html" data-auth-user hidden>Tu cuenta</a><a role="menuitem" href="iniciar-sesion.html" data-auth-guest>Inicia sesión</a><a role="menuitem" href="registro.html" data-auth-guest>Registro</a><button type="button" id="headerSignOut" data-auth-user hidden>Cerrar sesión</button></div>`;
  nav.append(accountNav);
  accountMenu = accountNav.querySelector("#accountMenu");
  accountToggle = accountNav.querySelector("#accountMenuToggle");
}
function renderAccountMenu(user) {
  if (!accountMenu || !accountToggle) return;
  const signedIn = Boolean(user);
  accountToggle.textContent = signedIn ? "Tu cuenta" : "Inicia sesión";
  accountToggle.setAttribute("aria-label", signedIn ? "Abrir menú de tu cuenta" : "Inicia sesión o crea una cuenta");
  accountMenu.querySelectorAll("[data-auth-guest]").forEach((item) => { item.hidden = signedIn; });
  accountMenu.querySelectorAll("[data-auth-user]").forEach((item) => { item.hidden = !signedIn; });
  const email = accountMenu.querySelector("[data-account-email]");
  if (email) {
    email.textContent = user?.email || "";
    email.hidden = !signedIn;
  }
}

if (accountMenu && accountToggle) {
  accountToggle.addEventListener("click", () => {
    const expanded = accountToggle.getAttribute("aria-expanded") === "true";
    accountToggle.setAttribute("aria-expanded", String(!expanded));
    accountMenu.hidden = expanded;
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".account-nav")) {
      accountToggle.setAttribute("aria-expanded", "false");
      accountMenu.hidden = true;
    }
  });
}

const signOut = document.querySelector("#headerSignOut");
signOut?.addEventListener("click", async () => {
  if (!supabase) return;
  signOut.disabled = true;
  const { error } = await supabase.auth.signOut();
  if (!error) window.location.assign("index.html");
  else signOut.disabled = false;
});

const menuButton = document.querySelector("#menuBtn");
const menu = document.querySelector("#menu");
if (menuButton && menu && !document.querySelector("#worldMap")) {
  menuButton.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  menu.addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
}

const refreshForUser = async (user) => {
  renderAccountMenu(user);
  try { renderFavorites(await loadFavorites(user?.id || null)); }
  catch { renderFavorites([]); }
};
listenToAuth((_event, session) => { void refreshForUser(session?.user || null); });
window.addEventListener("rumbo:favorites-change", (event) => renderFavorites(event.detail?.ids || []));
window.addEventListener("rumbo:auth-error", (event) => {
  const message = document.querySelector("#authGlobalMessage");
  if (message) { message.textContent = event.detail?.message || "No se pudo sincronizar la cuenta."; message.hidden = false; }
});
if (supabase) {
  void supabase.auth.getSession().then(({ data }) => refreshForUser(data.session?.user || null)).catch(() => refreshForUser(null));
} else {
  void refreshForUser(null);
}

