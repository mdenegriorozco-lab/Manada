import type { Metadata } from "next";
import Link from "next/link";
import { List, FilaEnlace } from "@/components/Card";
import { buttonClass } from "@/components/Button";
import { PageHeader } from "@/components/PageHeader";
import { Avisos } from "@/features/cuidados/Avisos";
import { Calendario } from "@/features/cuidados/Calendario";
import { PedirAvisos } from "@/features/avisos/PedirAvisos";
import { leerContexto, leerEventos, leerHoy, puedeEditar } from "@/features/cuidados/datos";
import { DiaPorMascota } from "@/features/cuidados/DiaPorMascota";
import { enlaceHoy } from "@/features/cuidados/enlaces";
import { FiltroPersona } from "@/features/cuidados/FiltroPersona";
import { HoyPorUrgencia } from "@/features/cuidados/HoyPorUrgencia";
import { diaValido, mesValido, porFechaYHora, semanaDe, sumarMeses } from "@/features/cuidados/mes";
import { Semana } from "@/features/cuidados/Semana";
import { leerSinCuidados } from "@/features/cuidados/sinCuidados";
import { mayuscula, cuando, aLas, diaYHora } from "@/features/cuidados/textos";
import { avance, esDe } from "@/features/cuidados/urgencia";
import { SinMascotas } from "@/features/cuidados/Vacios";
import { formatFecha, sumarDias } from "@/lib/fechas";
import { requireUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Hoy" };

/** Hoy, por urgencia. Otros días se abren con `?dia=`, con su semana, y el mes con `?mes=`. */
export default async function PaginaHoy({ searchParams }: PageProps<"/hoy">) {
  await requireUser();
  const [ctx, query] = await Promise.all([leerContexto(), searchParams]);

  if (!ctx.mascotas.length) {
    return (
      <>
        <PageHeader title="Hoy" />
        <SinMascotas />
      </>
    );
  }

  const pedido = diaValido(query.dia);
  const mes = query.mes === undefined ? null : mesValido(query.mes, ctx.hoy);
  const dia = !mes
    ? (pedido ?? ctx.hoy)
    : pedido?.startsWith(mes)
      ? pedido
      : ctx.hoy.startsWith(mes)
        ? ctx.hoy
        : null;

  const personas = new Map(ctx.mascotas.flatMap((m) => m.cuidadores.map((c) => [c.id, c.nombre])));
  // Un filtro que ya no existe se ignora.
  const persona =
    typeof query.persona === "string" && (query.persona === "nadie" || query.persona === "mio" || personas.has(query.persona))
      ? query.persona
      : "todas";

  const semana = semanaDe(dia ?? ctx.hoy);
  const [desde, hasta] = mes
    ? [`${mes}-01`, sumarDias(`${sumarMeses(mes, 1)}-01`, -1)]
    : [semana[0], semana[6]];
  const esHoy = !mes && dia === ctx.hoy;
  const [visibles, deHoy] = await Promise.all([
    leerEventos(
      ctx.mascotas.map((m) => m.id),
      desde,
      hasta,
    ),
    esHoy ? leerHoy(ctx) : null,
  ]);
  const suyos = (lista: typeof visibles = []) => lista.filter((e) => esDe(e, persona, ctx.yo));
  const eventos = suyos(visibles);
  const delDia = deHoy ? suyos(deHoy.deHoy) : eventos.filter((e) => e.due_on === dia);
  const atrasados = suyos(deHoy?.atrasados);

  const filtros = { mes, dia, persona };
  const fecha = dia && formatFecha(dia, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
  const hechos = delDia.filter((e) => e.status !== "pending").length;
  const total = delDia.length + atrasados.length;
  const resumen = esHoy ? avance(hechos, total) : null;

  const conAlgo = new Set([...delDia, ...atrasados, ...(deHoy?.proximos ?? [])].map((e) => e.pet_id));
  const sinRutina =
    esHoy && persona === "todas"
      ? await leerSinCuidados(ctx.mascotas.filter((m) => puedeEditar(m) && !conAlgo.has(m.id)))
      : [];

  // A quien solo mira no le llegan avisos, así que no se le ofrecen.
  const editables = new Map(ctx.mascotas.filter(puedeEditar).map((m) => [m.id, m.nombre]));
  const ejemplo = [...(deHoy?.deHoy ?? []), ...(deHoy?.proximos ?? [])]
    .filter((e) => e.status === "pending" && editables.has(e.pet_id))
    .sort(porFechaYHora)[0];
  const porInvitar = ctx.mascotas.find((m) => m.rol === "owner" && m.cuidadores.length === 1);

  return (
    <Avisos>
      <PageHeader
        title={
          dia === ctx.hoy ? (
            <>
              <span className="sr-only">Hoy, {fecha}</span>
              <span aria-hidden="true">
                Hoy
                <span className="block font-body text-base font-normal text-muted">{fecha}</span>
              </span>
            </>
          ) : fecha ? (
            <span className="text-2xl">{mayuscula(fecha)}</span>
          ) : (
            "Calendario"
          )
        }
        action={
          <Link
            href={enlaceHoy(
              filtros,
              mes ? { mes: null, dia: dia === ctx.hoy ? null : dia } : { mes: (dia ?? ctx.hoy).slice(0, 7) },
            )}
            scroll={false}
            className={buttonClass("secondary", "min-h-11 shrink-0 border-line px-4")}
          >
            {!mes ? "Ver mes" : dia === ctx.hoy || !dia ? "Ver hoy" : "Ver semana"}
          </Link>
        }
      />
      <div className="flex flex-col gap-4">
        {mes ? (
          <Calendario ctx={ctx} eventos={eventos} filtros={{ ...filtros, mes }} />
        ) : !esHoy ? (
          <Semana ctx={ctx} dias={semana} eventos={eventos} filtros={{ ...filtros, dia: dia ?? ctx.hoy }} />
        ) : null}
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2 empty:hidden">
          {dia !== ctx.hoy && (
            <Link
              href={enlaceHoy(filtros, { mes: null, dia: null })}
              scroll={false}
              className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Volver a hoy
            </Link>
          )}
          {resumen && (
            <div className="min-w-0 flex-1 basis-24">
              <p className="font-semibold">{resumen}</p>
              <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(100 * hechos) / total}%` }} />
              </span>
            </div>
          )}
          {(personas.size > 1 || persona !== "todas") && (
            <FiltroPersona
              persona={persona}
              personas={[...personas].map(([id, nombre]) => ({ id, nombre }))}
            />
          )}
        </div>
        {esHoy ? (
          <HoyPorUrgencia
            ctx={ctx}
            hora={diaYHora(new Date().toISOString(), ctx.timezone).hora}
            fecha={fecha!}
            delDia={delDia}
            atrasados={atrasados}
            proximos={suyos(deHoy?.proximos)}
            sinRutina={sinRutina}
          />
        ) : (
          <DiaPorMascota ctx={ctx} dia={dia} delDia={delDia} />
        )}
        <List>
          <FilaEnlace
            href="/cuidados"
            title="Ver todos los cuidados"
            detail="Lo que se repite, cada cuánto y su historial"
          />
          {esHoy && porInvitar && (
            <FilaEnlace
              href={`/mascotas/${porInvitar.id}/personas?invitar=1`}
              title="Invitar a tu familia"
              detail={`Para cuidar juntos a ${porInvitar.nombre}`}
            />
          )}
        </List>
      </div>
      {ejemplo && (
        <PedirAvisos
          mascota={editables.get(ejemplo.pet_id)!}
          titulo={ejemplo.plan.title}
          cuando={`Le toca ${cuando(ejemplo.due_on, ctx.hoy)}${ejemplo.due_time ? ` ${aLas(ejemplo.due_time)}` : ""}`}
        />
      )}
    </Avisos>
  );
}
