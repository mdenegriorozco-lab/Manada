import { requireUser } from "@/lib/supabase/server";

/** De estas mascotas, las que no tienen ningún cuidado activo. */
export async function leerSinCuidados<T extends { id: string }>(mascotas: T[]): Promise<T[]> {
  if (!mascotas.length) return [];
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("care_plans")
    .select("pet_id")
    .in("pet_id", mascotas.map((m) => m.id))
    .eq("active", true);
  // Es solo una sugerencia: si falla, no se muestra.
  if (error) {
    console.error("No se pudo revisar qué mascotas no tienen cuidados:", error.message);
    return [];
  }
  const con = new Set(data.map((p) => p.pet_id));
  return mascotas.filter((m) => !con.has(m.id));
}
