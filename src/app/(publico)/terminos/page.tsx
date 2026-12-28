import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { leerContacto } from "@/features/cuenta/contacto";
import { ENLACE, Lista, QuienResponde, Seccion, Vigencia } from "@/features/cuenta/Documento";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Las reglas para usar Manada: qué hace, qué no hace y cómo salir.",
};

export default async function PaginaTerminos() {
  const volver = (await getUser())
    ? { href: "/ajustes", texto: "Volver a Ajustes" }
    : { href: "/", texto: "Volver al inicio" };

  return (
    <main className="mx-auto w-full max-w-[40rem] px-4 pt-(--arriba) [--arriba:calc(0.75rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <PageHeader volver={volver} title="Términos de uso de Manada" />
      <p>
        Manada ayuda a una familia a compartir el cuidado de sus mascotas. Al crear tu cuenta
        aceptas estas reglas.
      </p>
      <Vigencia />

      <Seccion titulo="Quién ofrece Manada">
        <QuienResponde {...leerContacto(process.env)} />
      </Seccion>

      <Seccion titulo="Tu cuenta">
        <Lista>
          <li>Necesitas tener 14 años o más.</li>
          <li>Usa un correo tuyo. Quien entra a ese correo puede entrar a tu cuenta: cuídalo.</li>
          <li>Hoy Manada es gratis. Si algún día algo tiene costo, tú decides antes de pagar.</li>
        </Lista>
      </Seccion>

      <Seccion titulo="Compartir una mascota">
        <Lista>
          <li>
            Un dueño decide a quién invita, con qué rol, y puede quitarlo. También puede borrar la
            mascota con todo su historial.
          </li>
          <li>Todas las personas de una mascota ven lo que se anota sobre ella, también los gastos.</li>
          <li>Comparte los links de invitación solo con quien quieras que entre.</li>
          <li>
            Si dejas una mascota compartida, lo que anotaste se queda para que su historial siga
            completo.
          </li>
        </Lista>
      </Seccion>

      <Seccion titulo="Lo que subes">
        <Lista>
          <li>
            Tus notas, fotos y documentos son tuyos. Solo nos permites guardarlos y mostrarlos a las
            personas con las que compartes la mascota, para que la app funcione.
          </li>
          <li>Sube solo lo que tengas derecho a compartir, y evita datos delicados de personas.</li>
          <li>
            No uses Manada para dañar a otros, entrar a cuentas ajenas o afectar el servicio.
          </li>
        </Lista>
      </Seccion>

      <Seccion titulo="Manada no reemplaza al veterinario">
        <p>
          Las plantillas y las fechas que sugiere la app son una guía general. Las vacunas, las
          medicinas y las dosis las decide tu veterinario. Si tu mascota está mal, llévala o llama:
          no esperes un aviso de la app.
        </p>
      </Seccion>

      <Seccion titulo="Los avisos pueden fallar">
        <p>
          Un aviso puede llegar tarde o no llegar por tu celular, tu conexión o una falla nuestra. No
          dependas solo de Manada para una medicina que no puede esperar.
        </p>
      </Seccion>

      <Seccion titulo="De qué respondemos">
        <p>
          Cuidamos el servicio, pero no podemos prometer que nunca falle. Guarda aparte los
          documentos importantes de tu mascota. Nada de esto limita los derechos que te da la ley ni
          nuestra responsabilidad por lo que hagamos con intención o por descuido.
        </p>
      </Seccion>

      <Seccion titulo="Salir o terminar">
        <Lista>
          <li>
            Puedes borrar tu cuenta cuando quieras en{" "}
            <Link href="/ajustes/cuenta" className={ENLACE}>
              Ajustes
            </Link>
            , sin costo.
          </li>
          <li>
            Si alguien incumple estas reglas podemos suspender su cuenta. Le escribiremos antes para
            explicar el motivo y que pueda responder, salvo que haya que frenar un daño de inmediato.
          </li>
          <li>
            Si dejamos de ofrecer Manada, avisaremos con al menos 30 días para que pidas una copia de
            tus datos.
          </li>
        </Lista>
      </Seccion>

      <Seccion titulo="Tus datos">
        <p>
          Qué guardamos, para qué y cómo borrarlo está en{" "}
          <Link href="/privacidad" className={ENLACE}>
            tu privacidad en Manada
          </Link>
          .
        </p>
      </Seccion>

      <Seccion titulo="Cambios y reclamos">
        <p>
          Si cambia algo importante, te lo mostraremos al entrar y te pediremos aceptarlo. Si no estás
          de acuerdo, puedes borrar tu cuenta.
        </p>
        <p>
          Se aplican las leyes del Perú. Si tienes un reclamo, escríbenos primero: respondemos en 15
          días hábiles. También puedes acudir al Indecopi o a la autoridad que corresponda.
        </p>
      </Seccion>
    </main>
  );
}
