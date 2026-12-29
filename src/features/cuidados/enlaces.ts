/** `mes` null: se ve la semana. */
export type FiltrosCalendario = { mes: string | null; dia: string | null; persona: string };

/** La misma pantalla con otros filtros. */
export function enlaceHoy(filtros: FiltrosCalendario, cambios: Partial<FiltrosCalendario> = {}) {
  const { mes, dia, persona } = { ...filtros, ...cambios };
  const query = new URLSearchParams();
  if (mes) query.set("mes", mes);
  if (dia) query.set("dia", dia);
  if (persona !== "todas") query.set("persona", persona);
  return query.size ? `/hoy?${query}` : "/hoy";
}
