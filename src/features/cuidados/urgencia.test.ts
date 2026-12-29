import { describe, expect, it } from "vitest";
import type { Contexto, Evento } from "./datos";
import { avance, detalleHecho, detallePasado, esDe, porUrgencia, sePaso } from "./urgencia";

const HOY = "2026-12-28";
const evento = (cambios: Partial<Evento> = {}) =>
  ({
    due_on: HOY,
    due_time: null,
    status: "pending",
    assigned_to: null,
    done_by: null,
    done_at: null,
    ...cambios,
  }) as Evento;
const ctx = {
  yo: "rosa",
  hoy: HOY,
  timezone: "America/Lima",
  nombres: new Map([["mateo", "Mateo"]]),
} as unknown as Contexto;

describe("sePaso", () => {
  it("mira la hora de hoy", () => {
    expect(sePaso(evento({ due_time: "08:00:00" }), HOY, "16:55")).toBe(true);
    expect(sePaso(evento({ due_time: "08:00:00" }), HOY, "08:00")).toBe(false);
    expect(sePaso(evento({ due_time: "20:00:00" }), HOY, "16:55")).toBe(false);
  });
  it("sin hora vale todo el día, y lo hecho no se reclama", () => {
    expect(sePaso(evento(), HOY, "23:59")).toBe(false);
    expect(sePaso(evento({ due_on: "2026-12-27" }), HOY, "00:00")).toBe(true);
    expect(sePaso(evento({ due_time: "08:00:00", status: "done" }), HOY, "16:55")).toBe(false);
  });
});

it("ordena por urgencia: lo de hoy que se pasó va antes que lo de otros días", () => {
  const manana = evento({ id: "a", due_time: "08:00:00" });
  const noche = evento({ id: "b", due_time: "20:00:00" });
  const libre = evento({ id: "c" });
  const hecho = evento({ id: "d", status: "done" });
  const viejo = evento({ id: "e", due_on: "2026-12-26" });
  const grupos = porUrgencia([viejo], [libre, hecho, noche, manana], HOY, "16:55");
  expect(grupos.pasados).toEqual([manana, viejo]);
  expect(grupos.faltan).toEqual([noche, libre]);
  expect(grupos.hechos).toEqual([hecho]);
});

it("explica lo que se pasó y de qué día era lo hecho", () => {
  expect(detallePasado(evento({ due_time: "08:00:00", assigned_to: "rosa" }), ctx).replace(/\u00a0/g, " ")).toBe(
    "Era a las 8:00 a. m. Te toca a ti",
  );
  expect(detallePasado(evento({ due_on: "2026-12-27" }), ctx)).toBe("Tocaba ayer. Sin responsable");
  const hecho = { status: "done", done_by: "mateo", done_at: "2026-12-28T15:00:00Z" } as const;
  expect(detalleHecho(evento({ ...hecho, due_on: "2026-12-29" }), ctx)).toMatch(/^Era para mañana\. Lo hizo Mateo/);
  expect(detalleHecho(evento(hecho), ctx)).toMatch(/^Lo hizo Mateo/);
});

it("lo mío incluye lo que nadie tiene asignado", () => {
  expect(esDe(evento(), "mio", "rosa")).toBe(true);
  expect(esDe(evento({ assigned_to: "rosa" }), "mio", "rosa")).toBe(true);
  expect(esDe(evento({ assigned_to: "mateo" }), "mio", "rosa")).toBe(false);
  expect(esDe(evento({ status: "done", done_by: "mateo" }), "mio", "rosa")).toBe(false);
  expect(esDe(evento(), "mateo", "rosa")).toBe(false);
});

it("cuenta lo listo", () => {
  expect(avance(0, 0)).toBeNull();
  expect(avance(0, 1)).toBe("0 de 1 listo");
  expect(avance(2, 6)).toBe("2 de 6 listos");
  expect(avance(6, 6)).toBe("Todo está listo por hoy.");
});
