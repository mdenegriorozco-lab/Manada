Datos de cada persona: aceptar los términos, borrar la cuenta y las páginas legales.

- `/ajustes/cuenta` muestra qué pasa con cada mascota antes de confirmar. La regla está en
  `logica.ts` para la pantalla y en `delete_my_account()` para la base, que es la que decide.
- Las mascotas que nadie más cuida se borran con sus archivos. Las compartidas siguen; lo que la
  persona anotó queda como "Exmiembro". Quien es la única dueña de una compartida primero nombra a otra.
- Los archivos se borran desde la app antes que la cuenta: Supabase no deja borrarlos con SQL.
- `/privacidad` debe decir la verdad: si cambia qué se guarda, dónde o por cuánto tiempo, cámbiala
  en el mismo pull request. `PRIVACIDAD_RESPONSABLE`,
  `PRIVACIDAD_CORREO` y `PRIVACIDAD_REGISTRO` salen de las variables
  del servidor, para no publicar datos personales en este repositorio.
- `/bienvenida` pide el nombre y dos casillas sin marcar: términos (con 14 años o más) y uso de datos.
  `legal_acceptances` guarda la versión y la hora. Al subir `VERSION_LEGAL` (`version.ts`), la app
  vuelve a pedir la aceptación a todos; súbela solo si cambia algo de fondo.
- En pruebas de navegador, una cuenta creada por API debe aceptar antes de abrir la app: inserta
  `{ version: VERSION_LEGAL }` en `legal_acceptances`.
- `/privacidad` y `/terminos` son borradores hasta que los revise un abogado.
