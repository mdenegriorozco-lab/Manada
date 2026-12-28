import { z } from "zod";
import { esquemaNombre } from "@/features/miembros/perfil";

const marcada = (mensaje: string) => z.literal("on", { error: mensaje });

export const esquemaBienvenida = z.object({
  nombre: esquemaNombre,
  terminos: marcada("Para usar Manada necesitas tener 14 años o más y aceptar los términos."),
  datos: marcada("Sin tu autorización no podemos guardar tus datos ni darte el servicio."),
});

type Campo = keyof z.infer<typeof esquemaBienvenida>;

export type EstadoBienvenida = {
  error?: string;
  errores?: Partial<Record<Campo, string>>;
  valores?: { nombre: string; terminos: boolean; datos: boolean };
};

/** Lee el formulario; si algo falta, devuelve también lo que la persona ya puso. */
export function leerBienvenida(formData: FormData) {
  const crudo = {
    nombre: String(formData.get("nombre") ?? ""),
    terminos: formData.get("terminos"),
    datos: formData.get("datos"),
  };
  const valores = {
    nombre: crudo.nombre,
    terminos: crudo.terminos === "on",
    datos: crudo.datos === "on",
  };
  const leido = esquemaBienvenida.safeParse(crudo);
  if (leido.success) return { ok: true as const, nombre: leido.data.nombre, valores };

  const errores: EstadoBienvenida["errores"] = {};
  for (const { path, message } of leido.error.issues) errores[path[0] as Campo] ??= message;
  return { ok: false as const, errores, valores };
}
