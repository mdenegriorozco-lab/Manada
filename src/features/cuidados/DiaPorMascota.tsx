import type { ReactNode } from "react";
import { List } from "@/components/Card";
import { TarjetaMascota } from "@/components/Collar";
import { formatFecha } from "@/lib/fechas";
import { AgregarCuidado } from "./AgregarCuidado";
import { puedeEditar, type Contexto, type Evento, type Mascota } from "./datos";
import { FilaEvento } from "./FilaEvento";
import { porFechaYHora } from "./mes";

function Grupo({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <div className="border-t border-line pt-3">
      <h3 className="px-4 text-sm text-muted">{titulo}</h3>
      <List>{children}</List>
    </div>
  );
}

function SeccionMascota({
  ctx,
  mascota,
  dia,
  fecha,
  delDia,
}: {
  ctx: Contexto;
  mascota: Mascota;
  dia: string;
  fecha: string;
  delDia: Evento[];
}) {
  return (
    <section aria-label={mascota.nombre}>
      <TarjetaMascota {...mascota}>
        <div className="mt-2 flex flex-col">
          {delDia.length > 0 ? (
            <Grupo titulo="Para este día">
              {[...delDia].sort(porFechaYHora).map((e) => (
                <FilaEvento key={e.id} evento={e} ctx={ctx} />
              ))}
            </Grupo>
          ) : (
            <p className="border-t border-line px-4 py-4 text-muted">
              No hay cuidados este día.
            </p>
          )}
          {puedeEditar(mascota) && (
            <AgregarCuidado mascota={{ id: mascota.id, nombre: mascota.nombre }} dia={dia} fecha={fecha} />
          )}
        </div>
      </TarjetaMascota>
    </section>
  );
}

/** Un día que no es hoy, mascota por mascota: qué toca y el botón para agregar algo ese día. */
export function DiaPorMascota({
  ctx,
  dia,
  delDia,
}: {
  ctx: Contexto;
  dia: string | null;
  delDia: Evento[];
}) {
  if (!dia) return <p className="text-muted">Elige un día del mes para ver o agregar cuidados.</p>;

  const fecha = formatFecha(dia, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");

  return (
    <div className="flex flex-col gap-4">
      {ctx.mascotas.map((mascota) => (
        <SeccionMascota
          key={mascota.id}
          ctx={ctx}
          mascota={mascota}
          dia={dia}
          fecha={fecha}
          delDia={delDia.filter((e) => e.pet_id === mascota.id)}
        />
      ))}
    </div>
  );
}
