import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

// Cliente compartido por el panel y la cuenta del ciudadano.
// Clave publicable: puede ir en el navegador porque RLS decide qué ve cada cuenta
// (el ingeniero ve todos los casos; el ciudadano solo los suyos).
const URL = import.meta.env.VITE_SUPABASE_URL;
const CLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = URL && CLAVE ? createClient(URL, CLAVE) : null;

/** Sin Supabase configurado la app corre sola: casos de ejemplo y datos en el navegador (demo.js). */
export const DEMO = !supabase;

/** Sesión actual: undefined mientras se lee la guardada, null si no hay sesión. */
export function useSesion() {
  const [sesion, setSesion] = useState(supabase ? undefined : null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSesion(data.session));
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return sesion;
}

/** El rol lo asigna un admin en app_metadata; el usuario no puede cambiárselo. */
export const esIngeniero = (sesion) => sesion?.user?.app_metadata?.rol === "ingeniero";

/**
 * Cabecera para POST /analizar: con sesión, el reporte queda en "Mis reportes"; sin sesión, es anónimo.
 * Uso: fetch(`${API_URL}/analizar`, { method: "POST", body: datos, headers: await cabeceraSesion() })
 */
export async function cabeceraSesion() {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession(); // supabase-js renueva el token si venció
  return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
}
