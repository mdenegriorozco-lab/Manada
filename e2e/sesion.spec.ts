import { expect, test, type Page } from "@playwright/test";

// Necesita el Supabase local (ver AGENTS.md); sin él, se omite.
const LOCAL = /^http:\/\/(127\.0\.0\.1|localhost):54321/.test(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
);
const CORREOS = "http://127.0.0.1:54324/api/v1";

async function entrar(page: Page, correo: string) {
  await page.getByLabel("Correo").fill(correo);
  await page.getByRole("button", { name: "Enviarme un código" }).click();
  await expect(page.getByLabel(/código/i)).toBeVisible();

  let codigo = "";
  await expect(async () => {
    const lista = await page.request.get(`${CORREOS}/search?query=to:${correo}`);
    const { messages } = await lista.json();
    const mensaje = await page.request.get(`${CORREOS}/message/${messages[0].ID}`);
    codigo = /\b\d{6}\b/.exec((await mensaje.json()).Text)![0];
  }).toPass({ timeout: 10_000 });

  await page.getByLabel(/código/i).fill(codigo);
  await page.locator("form button[type=submit]").click();
}

test("entrar con código, poner el nombre y salir", async ({ page }) => {
  test.skip(!LOCAL, "Falta el Supabase local");
  await page.goto("/gastos");
  await entrar(page, `ana-${Date.now()}@example.com`);

  await expect(page).toHaveURL(/\/bienvenida/);
  await page.getByLabel("Tu nombre").fill("Ana");
  const terminos = page.getByRole("checkbox", { name: /14 años o más/ });
  const datos = page.getByRole("checkbox", { name: /Autorizo que Manada use mis datos/ });
  await expect(terminos).not.toBeChecked();
  await expect(datos).not.toBeChecked();

  // Sin las dos casillas no sigue, conserva lo escrito y tampoco abre el resto de la app.
  await terminos.check();
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page.getByText(/Sin tu autorización no podemos/)).toBeVisible();
  await expect(page.getByLabel("Tu nombre")).toHaveValue("Ana");
  await expect(terminos).toBeChecked();
  await page.goto("/hoy");
  await expect(page).toHaveURL(/\/bienvenida/);

  await page.goto("/bienvenida?next=%2Fgastos");
  await page.getByLabel("Tu nombre").fill("Ana");
  await terminos.check();
  await datos.press("Space");
  await page.getByRole("button", { name: "Guardar y continuar" }).click();
  await expect(page).toHaveURL(/\/gastos$/);

  await page.goto("/ajustes");
  await expect(page.getByLabel("Tu nombre")).toHaveValue("Ana");
  await page.getByRole("button", { name: /cerrar sesión/i }).click();
  await expect(page).not.toHaveURL(/\/ajustes/);
  await page.goto("/hoy");
  await expect(page).toHaveURL(/\/entrar/);
});

test("quien no acepta puede borrar su cuenta ahí mismo", async ({ page }) => {
  test.skip(!LOCAL, "Falta el Supabase local");
  await page.goto("/entrar");
  await entrar(page, `caro-${Date.now()}@example.com`);
  await expect(page).toHaveURL(/\/bienvenida/);
  await page.getByRole("button", { name: "Borrar mi cuenta" }).click();
  await page.getByLabel("Escribe BORRAR para confirmar").fill("BORRAR");
  await page.getByRole("button", { name: "Sí, borrar mi cuenta" }).click();
  await expect(page.getByRole("heading", { name: "Borramos tu cuenta" })).toBeVisible();
});
