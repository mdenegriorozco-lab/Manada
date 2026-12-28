import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { leerContacto } from "@/features/cuenta/contacto";
import {
  ENLACE,
  EnlaceCorreo,
  Lista,
  QuienResponde,
  Seccion,
  Vigencia,
} from "@/features/cuenta/Documento";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Qué datos guarda Manada, para qué, quién los ve y cómo borrarlos.",
};

export default async function PaginaPrivacidad() {
  // En la app instalada no hay botón de atrás: la flecha regresa a donde estaba.
  const volver = (await getUser())
    ? { href: "/ajustes", texto: "Volver a Ajustes" }
    : { href: "/", texto: "Volver al inicio" };
  const { responsable, correo } = leerContacto(process.env);
  const registro = process.env.PRIVACIDAD_REGISTRO?.trim();

  return (
    <main className="mx-auto w-full max-w-[40rem] px-4 pt-(--arriba) [--arriba:calc(0.75rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <PageHeader volver={volver} title="Tu privacidad en Manada" />
      <p>
        Manada guarda lo necesario para que tu familia comparta el cuidado de sus mascotas. No
        vendemos tus datos, no mostramos publicidad y no los usamos para entrenar inteligencia
        artificial.
      </p>
      <Vigencia />

      <Seccion titulo="Quién responde por tus datos">
        <QuienResponde responsable={responsable} correo={correo} />
        <p>
          Tus datos forman parte del banco de datos personales “Usuarios de Manada”
          {registro ? `, inscrito con el código ${registro}` : null}.
        </p>
      </Seccion>

      <Seccion titulo="Qué guardamos y para qué">
        <Lista>
          <li>
            <strong>Tu cuenta:</strong> tu correo y tu nombre, para que entres y tu familia sepa
            quién hizo cada cosa. Si entras con Google, también nos llegan tu identificador y el
            enlace a tu foto de perfil, que no mostramos. No vemos tu contraseña ni nada más de tu
            cuenta de Google.
          </li>
          <li>
            <strong>Tus mascotas:</strong> lo que tú y tu familia anotan. Puede ser su perfil,
            salud, peso, cuidados, gastos, fotos y documentos.
          </li>
          <li>
            <strong>Tus avisos:</strong> la hora que eliges y los datos que da tu navegador para
            enviarlos, solo si los activas.
          </li>
          <li>
            <strong>Tu sesión:</strong> una cookie para no pedirte entrar cada vez, y la dirección
            IP y el tipo de navegador, por seguridad. No usamos cookies de publicidad ni de
            seguimiento.
          </li>
        </Lista>
        <p>
          El correo y el nombre hacen falta: sin ellos no podemos crear tu cuenta. Todo lo demás es
          opcional, y si no lo das solo te pierdes esa función. Evita anotar datos delicados de
          personas en las notas.
        </p>
        <p>
          También guardamos qué versión de esta página y de los{" "}
          <Link href="/terminos" className={ENLACE}>
            términos de uso
          </Link>{" "}
          aceptaste, y cuándo. No tomamos decisiones automáticas sobre ti ni armamos perfiles.
        </p>
      </Seccion>

      <Seccion titulo="Quién los ve">
        <Lista>
          <li>
            Las personas con las que compartes una mascota ven tu nombre y todo lo de esa mascota,
            incluidos los gastos. No ven tu correo ni tus otras mascotas.
          </li>
          <li>
            Quien tenga un link de invitación vigente ve el nombre y la foto de la mascota. El link
            vence a los 7 días.
          </li>
          <li>
            Quien administra Manada puede acceder a la base de datos, solo para mantener el
            servicio o ayudarte.
          </li>
        </Lista>
      </Seccion>

      <Seccion titulo="Dónde están">
        <p>
          Los datos se guardan en Estados Unidos, fuera del Perú. Para funcionar, Manada usa estos
          servicios:
        </p>
        <Lista>
          <li>Supabase: la base de datos, los archivos y el ingreso.</li>
          <li>Vercel: el sitio web.</li>
          <li>GitHub: las copias de seguridad, cifradas.</li>
          <li>
            Google, si entras con tu cuenta de Google; y el servicio de avisos de tu navegador, si
            los activas.
          </li>
        </Lista>
      </Seccion>

      <Seccion titulo="Cuánto tiempo">
        <p>
          Los guardamos mientras tengas tu cuenta. Si borras algo, puede seguir hasta 30 días en
          las copias de seguridad.
        </p>
      </Seccion>

      <Seccion titulo="Qué puedes hacer">
        <Lista>
          <li>Ver y corregir tus datos en la app.</li>
          <li>
            Borrar tu cuenta en{" "}
            <Link href="/ajustes/cuenta" className={ENLACE}>
              Ajustes
            </Link>
            . Se borran también las mascotas que nadie más cuida. Las compartidas siguen con tu
            familia, sin tu nombre en lo que anotaste.
          </li>
          <li>
            Pedir una copia de tus datos, corregirlos, borrarlos u oponerte a su uso
            {correo ? (
              <>
                {" "}
                escribiendo a <EnlaceCorreo correo={correo} />
              </>
            ) : null}
            . Respondemos en 8 días hábiles si preguntas cómo los usamos, en 20 si pides verlos y en
            10 en los demás casos.
          </li>
          <li>
            Retirar tu autorización cuando quieras. Como sin tus datos la app no funciona, eso
            significa borrar tu cuenta. Los avisos los puedes apagar aparte, en Ajustes.
          </li>
          <li>
            Si no estás conforme, puedes reclamar ante la Autoridad Nacional de Protección de Datos
            Personales del Perú.
          </li>
        </Lista>
      </Seccion>

      <Seccion titulo="Menores de edad">
        <p>
          Manada es para personas de 14 años o más. Si tienes entre 14 y 17, lee esta página con
          calma y pregúntanos lo que no entiendas. Si sabemos que una cuenta es de alguien menor de
          14, la borramos.
        </p>
      </Seccion>

      <Seccion titulo="Si algo cambia">
        <p>
          Actualizaremos esta página y su fecha. Si el cambio es importante, te lo mostraremos al
          entrar y te pediremos aceptarlo. Si un problema de seguridad afecta tus datos, te
          avisaremos.
        </p>
      </Seccion>
    </main>
  );
}
