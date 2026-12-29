import Link from "next/link";
import type { ReactNode } from "react";
import { FilaEnlace, List } from "@/components/Card";
import { cx } from "@/components/cx";
import { Icono } from "@/components/Icono";
import { AgregarCuidado } from "./AgregarCuidado";
import { puedeEditar, type Contexto, type Evento } from "./datos";
import { FilaEvento } from "./FilaEvento";
import { agrupar, porFechaYHora } from "./mes";
import { nombrar } from "./textos";
import { detalleHecho, detallePasado, porUrgencia } from "./urgencia";

/** Una medicina olvidada varios días no debe tapar lo demás. */
const PASADOS_POR_PLAN = 3;

function Grupo({
  id,
  titulo,
  cuantos,
  alerta = false,
  children,
}: {
  id: string;
  titulo: string;
  cuantos?: number;
  alerta?: boolean;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="overflow-clip rounded-list bg-surface">
      <div className="flex items-baseline justify-between gap-3 px-4 pt-3 pb-1">
        <h2 id={id} className={cx("text-lg", alerta && "text-danger")}>
          {titulo}
        </h2>
        {cuantos !== undefined && <span className="text-sm text-muted">{cuantos}</span>}
      </div>
      <List className="rounded-none!">{children}</List>
    </section>
  );
}

/** Todo lo de hoy junto, lo más urgente primero, sin importar de qué mascota es. */
export function HoyPorUrgencia({
  ctx,
  hora,
  fecha,
  delDia,
  atrasados,
  proximos,
  sinRutina,
}: {
  ctx: Contexto;
  /** La hora de la persona, "HH:MM". */
  hora: string;
  /** El día en palabras. */
  fecha: string;
  delDia: Evento[];
  atrasados: Evento[];
  proximos: Evento[];
  /** Mascotas que todavía no tienen ningún cuidado. */
  sinRutina: { id: string; nombre: string }[];
}) {
  const { pasados, faltan, hechos } = porUrgencia(atrasados, delDia, ctx.hoy, hora);
  const conMascota = ctx.mascotas.length > 1;
  const editables = ctx.mascotas.filter(puedeEditar);
  const quienes = [...new Set(hechos.map((e) => (e.done_by === ctx.yo ? "tú" : nombrar(e.done_by, ctx.yo, ctx.nombres))))];

  return (
    <div className="flex flex-col gap-4">
      {pasados.length > 0 && (
        <Grupo id="pasados" titulo="Se pasó la hora" cuantos={pasados.length} alerta>
          {[...agrupar(pasados, (e) => e.plan_id)].map(([planId, suyos]) => {
            const visibles = suyos.length > PASADOS_POR_PLAN + 1 ? suyos.slice(0, PASADOS_POR_PLAN) : suyos;
            return [
              ...visibles.map((e) => (
                <FilaEvento key={e.id} evento={e} ctx={ctx} detalle={detallePasado(e, ctx)} alerta conMascota={conMascota} />
              )),
              visibles.length < suyos.length && (
                <li key={planId} className="px-4 py-1">
                  <Link href={`/cuidados/${planId}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                    Ver las {suyos.length} veces atrasadas de {suyos[0].plan.title}
                  </Link>
                </li>
              ),
            ];
          })}
        </Grupo>
      )}

      {faltan.length > 0 && (
        <Grupo id="faltan" titulo={pasados.length || hechos.length ? "Más tarde" : "Para hoy"}>
          {faltan.map((e) => (
            <FilaEvento key={e.id} evento={e} ctx={ctx} conMascota={conMascota} />
          ))}
        </Grupo>
      )}

      {!pasados.length && !faltan.length && !hechos.length && (
        <p className="rounded-list bg-surface px-4 py-4 text-muted">Hoy no toca nada.</p>
      )}

      {hechos.length > 0 && (
        <details className="group overflow-clip rounded-list border border-line">
          <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 px-4 py-2 -outline-offset-3 [&::-webkit-details-marker]:hidden">
            <strong className="shrink-0">{hechos.length === 1 ? "1 hecho" : `${hechos.length} hechos`}</strong>
            <span className="min-w-0 flex-1 truncate text-right text-sm text-muted">{quienes.join(", ")}</span>
            <Icono nombre="adelante" className="size-5 rotate-90 text-muted group-open:-rotate-90" />
          </summary>
          <List className="rounded-none!">
            {hechos.map((e) => (
              <FilaEvento key={e.id} evento={e} ctx={ctx} detalle={detalleHecho(e, ctx)} conMascota={conMascota} />
            ))}
          </List>
        </details>
      )}

      {(sinRutina.length > 0 || editables.length > 0) && (
        <div className="overflow-clip rounded-list bg-surface [&>*:first-child]:border-t-0">
          {sinRutina.length > 0 && (
            <ul className="divide-y divide-line">
              {sinRutina.map((m) => (
                <FilaEnlace
                  key={m.id}
                  href={`/mascotas/${m.id}/rutina`}
                  title={`Arma la rutina de ${m.nombre}`}
                  detail="Comidas, paseos y lo que hace cada día"
                />
              ))}
            </ul>
          )}
          {editables.length === 1 ? (
            <AgregarCuidado mascota={{ id: editables[0].id, nombre: editables[0].nombre }} dia={ctx.hoy} fecha={fecha} />
          ) : (
            editables.length > 1 && (
              <Link
                href="/cuidados/nuevo"
                className="flex min-h-13 items-center gap-2 border-t border-line px-4 font-semibold -outline-offset-3"
              >
                <Icono nombre="mas" className="size-5" />
                Agregar un cuidado
              </Link>
            )
          )}
        </div>
      )}

      {proximos.length > 0 && (
        <Grupo id="proximos" titulo="En los próximos días">
          {/* Solo la siguiente vez de cada cuidado: lo diario llenaría la lista. */}
          {[...agrupar([...proximos].sort(porFechaYHora), (e) => e.plan_id).values()].map(([e]) => (
            <FilaEvento key={e.id} evento={e} ctx={ctx} conFecha />
          ))}
        </Grupo>
      )}
    </div>
  );
}
