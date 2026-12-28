"use client";

import Link from "next/link";
import { useActionState, useId, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { FormMessage } from "@/components/FormMessage";
import { empezar } from "./accionBienvenida";
import type { EstadoBienvenida } from "./bienvenida";

function Casilla({
  name,
  marcada,
  error,
  children,
}: {
  name: string;
  marcada?: boolean;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex min-h-11 items-start gap-3 py-2">
        <input
          type="checkbox"
          name={name}
          defaultChecked={marcada}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={id} role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Se abre aparte para no perder lo que la persona ya escribió. */
function Documento({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} target="_blank" className="underline underline-offset-4">
      {children}
    </Link>
  );
}

export function FormularioBienvenida({ nombre, next }: { nombre: string; next: string }) {
  const [{ error, errores, valores }, accion, guardando] = useActionState<
    EstadoBienvenida,
    FormData
  >(empezar, {});

  return (
    <form action={accion} noValidate className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Tu nombre"
        name="nombre"
        hint="Así te verá tu familia cuando anotes un cuidado."
        autoComplete="given-name"
        maxLength={80}
        required
        defaultValue={valores?.nombre ?? nombre}
        error={errores?.nombre}
      />
      <Casilla name="terminos" marcada={valores?.terminos} error={errores?.terminos}>
        Tengo 14 años o más y acepto los <Documento href="/terminos">términos de uso</Documento>.
      </Casilla>
      <Casilla name="datos" marcada={valores?.datos} error={errores?.datos}>
        Autorizo que Manada use mis datos como explica{" "}
        <Documento href="/privacidad">la página de privacidad</Documento>, también en servicios
        fuera del Perú.
      </Casilla>
      <FormMessage>{error}</FormMessage>
      <Button type="submit" disabled={guardando}>
        {guardando ? "Guardando…" : "Guardar y continuar"}
      </Button>
    </form>
  );
}
