import { supabase } from "./supabaseClient.js";
import { destinationById } from "./catalog.js";

const storageKey = "rumbo-favorites";
const validIds = new Set(destinationById.keys());

function readGuestFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(stored)) return [];
    // Keep Amalfi as its own destination. Only IDs in the live catalog survive.
    const ids = [...new Set(stored.filter((id) => validIds.has(id)))];
    if (JSON.stringify(ids) !== JSON.stringify(stored)) localStorage.setItem(storageKey, JSON.stringify(ids));
    return ids;
  } catch {
    return [];
  }
}

function announce(ids) {
  window.dispatchEvent(new CustomEvent("rumbo:favorites-change", { detail: { ids } }));
}

export async function loadFavorites(userId = null) {
  if (!userId || !supabase) {
    const ids = readGuestFavorites();
    announce(ids);
    return ids;
  }
  const { data, error } = await supabase.from("favorites").select("destination_id").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw error;
  const ids = [...new Set((data || []).map((row) => row.destination_id).filter((id) => validIds.has(id)))];
  announce(ids);
  return ids;
}

export async function toggleFavorite(destinationId) {
  if (!validIds.has(destinationId)) throw new Error("Este destino no está en el catálogo de RUMBO.");
  const { data: sessionData, error: sessionError } = supabase
    ? await supabase.auth.getSession()
    : { data: { session: null }, error: null };
  if (sessionError) throw sessionError;
  const userId = sessionData.session?.user?.id;
  const current = await loadFavorites(userId);
  if (current.includes(destinationId)) {
    if (userId) {
      const { error } = await supabase.from("favorites").delete().eq("destination_id", destinationId).eq("user_id", userId);
      if (error) throw error;
    } else {
      localStorage.setItem(storageKey, JSON.stringify(current.filter((id) => id !== destinationId)));
    }
  } else if (userId) {
    const { error } = await supabase.from("favorites").insert({ destination_id: destinationId });
    if (error && error.code !== "23505") throw error;
  } else {
    localStorage.setItem(storageKey, JSON.stringify([...current, destinationId]));
  }
  return loadFavorites(userId);
}

export async function syncGuestFavorites(userId) {
  if (!userId) return [];
  const guestIds = readGuestFavorites();
  for (const destinationId of guestIds) {
    const { error } = await supabase.from("favorites").insert({ destination_id: destinationId });
    if (error && error.code !== "23505") throw error;
  }
  if (guestIds.length) localStorage.removeItem(storageKey);
  return loadFavorites(userId);
}

export function getGuestFavorites() {
  return readGuestFavorites();
}
