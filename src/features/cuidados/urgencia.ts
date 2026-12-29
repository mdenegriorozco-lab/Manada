import type { Contexto, Evento } from "./datos";
import { porFechaYHora, tocaA } from "./mes";
import { aLas, cuando, detalleConFecha, detalleEvento, mayuscula } from "./textos";

type Urgente = Pick<Evento, "due_on" | "due_time" | "status">;

/** Pendiente de un día anterior, o de hoy con su hora ya cumplida. Sin hora, vale todo el día. */
export function sePaso(evento: Urgente, hoy: string, hora: string) {
  if (evento.status !== "pending") return false;
  if (evento.due_on !== hoy) return evento.due_on < hoy;
  return evento.due_time !== null && evento.due_time.slice(0, 5) < hora;
}

/** Lo de hoy en tres grupos: lo que se pasó, lo que falta y lo hecho. `hora` es "HH:MM". */
export function porUrgencia<T extends Urgente>(atrasados: T[], delDia: T[], hoy: string, hora: string) {
  const pendientes = delDia.filter((e) => e.status === "pending").sort(porFechaYHora);
  return {
    // Primero lo de hoy: es lo que todavía se puede hacer a tiempo.
    pasados: [...pendientes.filter((e) => sePaso(e, hoy, hora)), ...atrasados],
    faltan: pendientes.filter((e) => !sePaso(e, hoy, hora)),
    hechos: delDia.filter((e) => e.status !== "pending").sort(porFechaYHora),
  };
}

/** "Era a las 8:00 a. m. Te toca a ti", "Tocaba ayer. Sin responsable". */
export function detallePasado(evento: Evento, ctx: Contexto) {
  if (evento.due_on !== ctx.hoy || !evento.due_time) return detalleConFecha(evento, ctx);
  return `Era ${aLas(evento.due_time)} ${detalleEvento({ ...evento, due_time: null }, ctx)}`;
}

/** Lo que era de otro día y se marcó hoy dice de cuándo era: no debe parecer lo de hoy. */
export function detalleHecho(evento: Evento, ctx: Contexto) {
  const detalle = detalleEvento(evento, ctx);
  return evento.due_on === ctx.hoy ? detalle : `${mayuscula(`era para ${cuando(evento.due_on, ctx.hoy)}`)}. ${detalle}`;
}

/** "mio": lo que me toca, lo que no tiene responsable y lo que yo hice. */
export function esDe(
  evento: { assigned_to: string | null; done_by: string | null; status: string },
  persona: string,
  yo: string,
) {
  if (persona !== "mio") return tocaA(evento, persona);
  return tocaA(evento, yo) || tocaA(evento, "nadie");
}

/** "2 de 6 listos". null si hoy no hay nada. */
export function avance(hechos: number, total: number) {
  if (!total) return null;
  return hechos === total ? "Todo está listo por hoy." : `${hechos} de ${total} ${total === 1 ? "listo" : "listos"}`;
}
