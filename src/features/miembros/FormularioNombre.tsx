"use client";

import { useActionState } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { FormMessage } from "@/components/FormMessage";
import { guardarNombre, type EstadoNombre } from "./actions";

export function FormularioNombre({ nombre }: { nombre: string }) {
  const [estado, accion, guardando] = useActionState<EstadoNombre, FormData>(guardarNombre, {});

  return (
    <form action={accion} className="flex flex-col gap-4">
      <Field
        label="Tu nombre"
        name="nombre"
        hint="Así te verá tu familia cuando anotes un cuidado."
        autoComplete="given-name"
        maxLength={80}
        required
        defaultValue={estado.valor ?? nombre}
        error={estado.error}
      />
      {estado.ok && <FormMessage tono="ok">Nombre guardado.</FormMessage>}
      <Button type="submit" disabled={guardando} variant="secondary">
        {guardando ? "Guardando…" : "Guardar nombre"}
      </Button>
    </form>
  );
}
