import type { ReactNode } from "react";
import { FormMessage } from "@/components/FormMessage";
import { formatFecha } from "@/lib/fechas";
import { VERSION_LEGAL } from "./version";
import type { Contacto } from "./contacto";

export const ENLACE = "underline underline-offset-4";

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mt-8 flex flex-col gap-3">
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

export function Lista({ children }: { children: ReactNode }) {
  return <ul className="flex list-disc flex-col gap-2 pl-5">{children}</ul>;
}

export function Vigencia() {
  return (
    <p className="mt-2 text-sm text-muted">
      Última actualización: {formatFecha(VERSION_LEGAL)}.
    </p>
  );
}

export function EnlaceCorreo({ correo }: { correo: string }) {
  return (
    <a href={`mailto:${correo}`} className={`${ENLACE} break-all`}>
      {correo}
    </a>
  );
}

export function QuienResponde({ responsable, correo }: Contacto) {
  return (
    <>
      {responsable && <p>{responsable}.</p>}
      {correo ? (
        <p>
          Para cualquier duda o pedido, escribe a <EnlaceCorreo correo={correo} />.
        </p>
      ) : (
        <FormMessage tono="info">
          Todavía estamos completando los datos de contacto. Mientras tanto, habla con la persona que
          te invitó a Manada.
        </FormMessage>
      )}
    </>
  );
}
