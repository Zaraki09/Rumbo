import { authRedirect, getCurrentSession, safeNextUrl, supabase } from "./lib/auth.js";

const messageBox = document.querySelector("[data-form-message]");
const showMessage = (message, kind = "success") => {
  if (!messageBox) return;
  messageBox.textContent = message;
  messageBox.dataset.kind = kind;
  messageBox.hidden = false;
};
const requireSupabase = () => {
  if (supabase) return true;
  showMessage("La autenticaciÃ³n aÃºn no estÃ¡ configurada para esta publicaciÃ³n. Comprueba las variables de Supabase en GitHub Actions.", "error");
  return false;
};
const friendlyError = (error) => {
  const known = {
    "Invalid login credentials": "El correo o la contraseña no son correctos.",
    "Email not confirmed": "Confirma tu correo antes de iniciar sesión.",
    "User already registered": "Ya existe una cuenta con ese correo. Prueba a iniciar sesión.",
    "Password should be at least 6 characters": "La contraseña debe tener al menos 6 caracteres.",
    "New password should be different from the old password": "La nueva contraseña debe ser distinta de la anterior.",
  };
  return known[error?.message] || "No se pudo completar la operación. Revisa los datos e inténtalo de nuevo.";
};
const setBusy = (form, busy) => {
  const button = form.querySelector("button[type=submit]");
  if (button) {
    button.disabled = busy;
    button.dataset.originalText ||= button.textContent;
    button.textContent = busy ? "Un momento…" : button.dataset.originalText;
  }
};

const registerForm = document.querySelector("#registerForm");
registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!requireSupabase()) return;
  const form = event.currentTarget;
  const data = new FormData(form);
  const nombre = String(data.get("nombre") || "").trim();
  const apellidos = String(data.get("apellidos") || "").trim();
  const email = String(data.get("email") || "").trim();
  const password = String(data.get("password") || "");
  if (password !== data.get("passwordConfirm")) return showMessage("Las contraseñas no coinciden.", "error");
  if (password.length < 8) return showMessage("Usa una contraseña de al menos 8 caracteres.", "error");
  setBusy(form, true);
  try {
    const { data: result, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { nombre, apellidos }, emailRedirectTo: authRedirect("mi-cuenta.html") },
    });
    if (error) throw error;
    if (result.session) window.location.assign("mi-cuenta.html");
    else showMessage("Te enviamos un correo para confirmar tu cuenta. Abre el enlace y luego inicia sesión.");
  } catch (error) {
    showMessage(friendlyError(error), "error");
  } finally { setBusy(form, false); }
});

const loginForm = document.querySelector("#loginForm");
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!requireSupabase()) return;
  const form = event.currentTarget;
  const data = new FormData(form);
  setBusy(form, true);
  try {
    const { error } = await supabase.auth.signInWithPassword({ email: String(data.get("email") || "").trim(), password: String(data.get("password") || "") });
    if (error) throw error;
    window.location.assign(safeNextUrl());
  } catch (error) {
    showMessage(friendlyError(error), "error");
  } finally { setBusy(form, false); }
});

const recoveryForm = document.querySelector("#recoveryForm");
recoveryForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!requireSupabase()) return;
  const form = event.currentTarget;
  const email = String(new FormData(form).get("email") || "").trim();
  setBusy(form, true);
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: authRedirect("nueva-contrasena.html") });
    if (error) throw error;
    showMessage("Si existe una cuenta con ese correo, recibirás un enlace para crear una contraseña nueva.");
  } catch (error) { showMessage(friendlyError(error), "error"); }
  finally { setBusy(form, false); }
});

const newPasswordForm = document.querySelector("#newPasswordForm");
newPasswordForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!requireSupabase()) return;
  const form = event.currentTarget;
  const data = new FormData(form);
  const password = String(data.get("password") || "");
  if (password !== data.get("passwordConfirm")) return showMessage("Las contraseñas no coinciden.", "error");
  if (password.length < 8) return showMessage("Usa una contraseña de al menos 8 caracteres.", "error");
  setBusy(form, true);
  try {
    const session = await getCurrentSession();
    if (!session) throw new Error("El enlace no es válido o ha caducado. Solicita uno nuevo.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    showMessage("Contraseña actualizada. Ya puedes entrar en tu cuenta.");
    window.setTimeout(() => window.location.assign("mi-cuenta.html"), 1200);
  } catch (error) { showMessage(error.message.startsWith("El enlace") ? error.message : friendlyError(error), "error"); }
  finally { setBusy(form, false); }
});

const accountForm = document.querySelector("#accountForm");
if (accountForm) {
  const accountStatus = document.querySelector("#accountStatus");
  const session = await getCurrentSession().catch(() => null);
  if (!session?.user) {
    const next = encodeURIComponent("mi-cuenta.html");
    window.location.replace(`iniciar-sesion.html?next=${next}`);
  } else {
    document.querySelector("#accountEmail").textContent = session.user.email || "";
    try {
      const { data: profile, error } = await supabase.from("profiles").select("nombre, apellidos, email").eq("id", session.user.id).single();
      if (error) throw error;
      accountForm.elements.nombre.value = profile.nombre || "";
      accountForm.elements.apellidos.value = profile.apellidos || "";
      document.querySelector("#accountEmail").textContent = profile.email || session.user.email || "";
    } catch (error) {
      accountStatus.textContent = error.code === "PGRST116"
        ? "No encontramos tu perfil. Comprueba que se haya aplicado la migración de perfiles."
        : "No se pudo cargar el perfil. Comprueba la conexión y que la migración esté aplicada.";
      accountStatus.dataset.kind = "error";
    }
  }
  accountForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const current = await getCurrentSession().catch(() => null);
    if (!current?.user) return window.location.replace("iniciar-sesion.html?next=mi-cuenta.html");
    const values = new FormData(accountForm);
    const button = accountForm.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const { data: updated, error } = await supabase.from("profiles").update({ nombre: String(values.get("nombre") || "").trim(), apellidos: String(values.get("apellidos") || "").trim() }).eq("id", current.user.id).select("id").maybeSingle();
      if (error) throw error;
      if (!updated) throw Object.assign(new Error("Profile row not found"), { code: "PGRST116" });
      accountStatus.textContent = "Tus datos se han actualizado.";
      accountStatus.dataset.kind = "success";
    } catch (error) {
      accountStatus.textContent = error.code === "42P01" ? "Falta aplicar la migración de perfiles en Supabase." : "No se pudieron guardar los cambios. Inténtalo de nuevo.";
      accountStatus.dataset.kind = "error";
    } finally { button.disabled = false; }
  });
}

document.querySelectorAll("[data-sign-out]").forEach((button) => button.addEventListener("click", async () => {
  button.disabled = true;
  const { error } = await supabase.auth.signOut();
  if (error) {
    button.disabled = false;
    showMessage("No se pudo cerrar sesión. Vuelve a intentarlo.", "error");
    return;
  }
  window.location.assign("index.html");
}));
