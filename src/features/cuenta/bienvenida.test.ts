import { expect, it } from "vitest";
import { leerBienvenida } from "./bienvenida";

function formulario(valores: Record<string, string>) {
  const datos = new FormData();
  for (const [nombre, valor] of Object.entries(valores)) datos.set(nombre, valor);
  return datos;
}

it("acepta el nombre con las dos casillas marcadas", () => {
  const leido = leerBienvenida(formulario({ nombre: " Ana ", terminos: "on", datos: "on" }));
  expect(leido).toMatchObject({ ok: true, nombre: "Ana" });
});

it.each(["terminos", "datos"])("no sigue sin marcar %s, y conserva lo demás", (falta) => {
  const todo: Record<string, string> = { nombre: "Ana", terminos: "on", datos: "on" };
  delete todo[falta];
  const leido = leerBienvenida(formulario(todo));
  if (leido.ok) throw new Error("no debía pasar");
  expect(Object.keys(leido.errores ?? {})).toEqual([falta]);
  expect(leido.valores).toEqual({
    nombre: "Ana",
    terminos: falta !== "terminos",
    datos: falta !== "datos",
  });
});
