import { describe, expect, it } from "vitest";
import { enlaceHoy } from "./enlaces";

describe("enlaceHoy", () => {
  const filtros = { mes: null, dia: null, persona: "todas" };

  it("no lleva filtros vacíos", () => {
    expect(enlaceHoy(filtros)).toBe("/hoy");
  });

  it("cambia uno y conserva los demás", () => {
    expect(enlaceHoy({ ...filtros, persona: "nadie" }, { mes: "2026-12", dia: "2026-12-28" })).toBe(
      "/hoy?mes=2026-12&dia=2026-12-28&persona=nadie",
    );
    expect(enlaceHoy({ mes: "2026-12", dia: "2026-12-28", persona: "todas" }, { mes: null })).toBe(
      "/hoy?dia=2026-12-28",
    );
  });
});
