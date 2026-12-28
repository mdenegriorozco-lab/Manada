import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { VERSION_LEGAL } from "./version";

/** true solo cuando sabemos que falta. Si la consulta falla, no deja a nadie fuera. */
export const faltaAceptar = cache(async (id: string): Promise<boolean> => {
  const supabase = await createClient();
  if (!supabase) return false;

  const { data, error } = await supabase
    .from("legal_acceptances")
    .select("version")
    .eq("user_id", id)
    .eq("version", VERSION_LEGAL)
    .maybeSingle();

  if (error) console.error("No se pudo leer la aceptación:", error.code, error.message);
  return !error && data === null;
});
