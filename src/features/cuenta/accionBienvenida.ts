"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { rutaSegura } from "@/lib/rutas";
import { requireUser } from "@/lib/supabase/server";
import { VERSION_LEGAL } from "./version";
import { leerBienvenida, type EstadoBienvenida } from "./bienvenida";

export async function empezar(
  _anterior: EstadoBienvenida,
  formData: FormData,
): Promise<EstadoBienvenida> {
  const { usuario, supabase } = await requireUser();
  const leido = leerBienvenida(formData);
  if (!leido.ok) return { errores: leido.errores, valores: leido.valores };

  // Primero la aceptación: sin ella no se guarda nada más.
  const aceptacion = await supabase
    .from("legal_acceptances")
    .upsert({ version: VERSION_LEGAL }, { onConflict: "user_id,version", ignoreDuplicates: true });
  const perfil = aceptacion.error
    ? null
    : await supabase
        .from("profiles")
        .update({ display_name: leido.nombre })
        .eq("id", usuario.id)
        .select("id");

  if (!perfil?.data?.length) {
    const causa = aceptacion.error ?? perfil?.error;
    console.error("No se pudo guardar la bienvenida:", causa?.message ?? "sin fila de perfil");
    return { error: "No pudimos guardar tus datos. Inténtalo otra vez.", valores: leido.valores };
  }

  revalidatePath("/", "layout");
  redirect(rutaSegura(formData.get("next")));
}
