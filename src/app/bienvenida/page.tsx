import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cerrarSesion } from "@/app/(app)/ajustes/actions";
import { Logo } from "@/components/Logo";
import { BotonCerrarSesion } from "@/features/avisos/BotonCerrarSesion";
import { faltaAceptar } from "@/features/cuenta/aceptacion";
import { BorrarCuenta } from "@/features/cuenta/BorrarCuenta";
import { leerReparto } from "@/features/cuenta/datos";
import { FormularioBienvenida } from "@/features/cuenta/FormularioBienvenida";
import { faltaNombre, leerPerfil } from "@/features/miembros/perfil";
import { rutaSegura } from "@/lib/rutas";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Bienvenida" };

export default async function PaginaBienvenida({ searchParams }: PageProps<"/bienvenida">) {
  const { usuario } = await requireUser();
  const next = rutaSegura((await searchParams).next);
  const [perfil, sinAceptar] = await Promise.all([
    leerPerfil(usuario.id),
    faltaAceptar(usuario.id),
  ]);
  if (perfil && !faltaNombre(perfil) && !sinAceptar) redirect(next);

  // Con mascotas a su cargo, borrar la cuenta tiene consecuencias que aquí no se explican.
  const { seBorran, faltaDueno } = await leerReparto();
  const sinMascotas = seBorran.length + faltaDueno.length === 0;

  return (
    <main className="mx-auto w-full max-w-md px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-10">
      <Logo />
      <h1 className="mt-8 mb-6">{faltaNombre(perfil) ? "¿Cómo te llamas?" : "Antes de seguir"}</h1>
      <FormularioBienvenida nombre={perfil?.display_name ?? ""} next={next} />
      <section className="mt-10 flex flex-col items-start gap-3 border-t border-line pt-6">
        <h2 className="text-base">¿Prefieres no aceptar?</h2>
        <p className="text-sm text-muted">
          {sinMascotas
            ? "Puedes salir, o borrar tu cuenta y tu correo ahora mismo."
            : "Puedes salir. Para borrar tu cuenta y tus mascotas, escríbenos: el correo está en la página de privacidad."}
        </p>
        <BotonCerrarSesion cerrarSesion={cerrarSesion} />
        {sinMascotas && <BorrarCuenta />}
      </section>
    </main>
  );
}
