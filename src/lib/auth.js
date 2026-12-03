import { supabase } from "./supabaseClient.js";
import { syncGuestFavorites } from "./favoriteService.js";

export { supabase };

export async function getCurrentSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function listenToAuth(callback) {
  if (!supabase) {
    callback("INITIAL_SESSION", null);
    return { data: { subscription: { unsubscribe() {} } } };
  }
  return supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && session?.user?.id) {
      // Supabase auth callbacks run synchronously; defer database work to avoid locking auth.
      window.setTimeout(() => syncGuestFavorites(session.user.id).catch((error) => {
        window.dispatchEvent(new CustomEvent("rumbo:auth-error", { detail: { message: error.message } }));
      }), 0);
    }
    callback(event, session);
  });
}

export function authRedirect(page, query = "") {
  const target = new URL(page, window.location.href);
  if (query) target.search = query;
  return target.href;
}

export function safeNextUrl() {
  const requested = new URLSearchParams(window.location.search).get("next");
  if (!requested || !/^[a-z0-9-]+\.html(?:[?#].*)?$/i.test(requested) || requested.startsWith("//")) return "mi-cuenta.html";
  return requested;
}
