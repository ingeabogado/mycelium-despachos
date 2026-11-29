import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Lock, Scale, ShieldCheck, FileText } from "lucide-react";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [
      { title: "Privacidad e Implicaciones Legales · Mycelium para Despachos" },
      {
        name: "description",
        content:
          "Documentación de privacidad, secreto profesional clínico y jurídico, analítica y aviso legal del prototipo Mycelium para Despachos.",
      },
      { property: "og:title", content: "Privacidad e Implicaciones Legales · Mycelium para Despachos" },
      {
        property: "og:description",
        content:
          "Cómo se protege el secreto clínico, la separación entre cliente pagador y beneficiario, y el uso de datos y cookies en este sitio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacidadPage,
});

function PrivacidadPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Volver al inicio
        </Link>
      </div>

      <header className="mb-10 border-b pb-6">
        <p className="text-xs font-medium tracking-widest text-mycelium-ink uppercase">
          Documentación legal y de privacidad
        </p>
        <h1 className="mt-1 text-4xl text-foreground sm:text-5xl">
          Privacidad e implicaciones legales
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Marco de confidencialidad para despachos multidisciplinarios por consulta, aviso sobre el
          carácter demostrativo del prototipo y política de privacidad y cookies de este sitio.
        </p>
      </header>

      <div className="space-y-10 text-sm leading-relaxed text-foreground/90">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl text-foreground">
            <Scale className="size-5 text-primary" />
            1. Separación entre cliente pagador y titular de datos sensibles
          </h2>
          <p>
            En despachos por consulta (abogados, psicólogos, médicos y fisioterapeutas) es frecuente
            que quien contrata y paga los honorarios —el <strong>cliente pagador</strong>, como Pablo
            Morales en el caso de estudio— sea una persona distinta a quien recibe la atención
            directa —el <strong>beneficiario o paciente</strong>, como Juan Morales.
          </p>
          <p>
            Desde el punto de vista jurídico, pagar honorarios o recibir reportes ejecutivos y
            comprobantes fiscales <strong>no otorga legitimación</strong> para acceder al expediente
            clínico, diagnósticos ni notas de psicoterapia del beneficiario. Los datos relativos a
            la salud física o mental constituyen <strong>datos personales sensibles</strong> (bajo la
            LFPDPPP en México y estándares equivalentes de protección de datos) y están cubiertos por
            el deber de secreto profesional y, en materia clínica, por los lineamientos del
            expediente clínico (NOM-004-SSA3-2012).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl text-foreground">
            <Lock className="size-5 text-primary" />
            2. Niveles de visibilidad y guardia previa a la IA
          </h2>
          <p>
            Para evitar filtraciones accidentales entre disciplinas o hacia terceros pagadores, la
            arquitectura clasifica cada nota en tres niveles explícitos:
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Confidencial · Solo autor:</strong> notas clínicas
              privadas que solo puede consultar el profesionista que las redactó.
            </li>
            <li>
              <strong className="text-foreground">Solo equipo del asunto:</strong> constancias
              expresamente autorizadas con consentimiento informado del beneficiario y notas
              estratégicas internas compartibles entre los profesionistas asignados.
            </li>
            <li>
              <strong className="text-foreground">Visible para cliente:</strong> avances procesales
              generales, calendario de citas y estado de cobranza dirigidos al pagador.
            </li>
          </ul>
          <p>
            Antes de consultar al modelo de inteligencia artificial, una guardia determinista en el
            servidor excluye todas las notas no autorizadas para el rol activo. En un despliegue en
            producción con datos reales, este control debe acompañarse de autenticación individual,
            registro de auditoría de accesos, consentimiento informado firmado y acuerdos de
            encargado de tratamiento con el proveedor de IA.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl text-foreground">
            <FileText className="size-5 text-primary" />
            3. Aviso de prototipo y datos ficticios
          </h2>
          <p>
            Esta aplicación es un prototipo demostrativo creado para el <strong>Hackathon 30x</strong>.
            Todos los nombres, teléfonos, correos, expedientes, notas clínicas y montos precargados
            son completamente ficticios. Por favor, <strong>no ingreses datos personales reales</strong>{" "}
            de clientes, pacientes ni procesos judiciales en este entorno de demostración. El
            contenido generado por la IA tiene fines exclusivamente ilustrativos y no constituye
            asesoría legal, psicológica ni médica.
          </p>
        </section>

        <section className="space-y-3 border-t pt-8">
          <h2 className="flex items-center gap-2 text-2xl text-foreground">
            <ShieldCheck className="size-5 text-primary" />
            4. Privacidad, analítica y cookies de este sitio
          </h2>
          <p>
            Utilizamos la analítica de visitantes de Lovable, que no emplea cookies, no almacena
            información en tu dispositivo, no conserva direcciones IP y no identifica a los
            visitantes. Lovable recopila estos datos por nosotros. La{" "}
            <a
              href="https://lovable.dev/privacy"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-4"
            >
              política de privacidad de Lovable
            </a>{" "}
            explica cómo los trata.
          </p>
          <p>
            Esta analítica registra las páginas visitadas, de dónde provienen los visitantes, su
            país, navegador, sistema operativo y tipo de dispositivo, cuánto tiempo permanecen, la
            velocidad de carga de las páginas, errores y clics. Los datos detallados se conservan
            durante 90 días y los resúmenes diarios durante un año.
          </p>
          <p>
            Registramos clics y otras acciones de cada visitante, salvo que tu navegador envíe una
            señal de Global Privacy Control. Contamos estadísticas básicas de visita para cada
            visitante: páginas visitadas, tiempo en la página, velocidad de carga y errores. Esto no
            utiliza cookies ni te identifica.
          </p>
          <p>
            Nuestro proveedor de alojamiento establece una cookie estrictamente necesaria. Garantiza
            que cada página que cargues provenga de la misma versión del sitio. No contiene
            información sobre ti y caduca en un plazo máximo de 7 días.
          </p>
          <p>
            Además, este sitio carga las tipografías <em>Instrument Serif</em> y <em>DM Sans</em>{" "}
            desde Google Fonts (Google recibe la solicitud de archivo de fuente desde tu navegador),
            guarda en el almacenamiento local del navegador (<code>localStorage</code>) únicamente el
            rol de demostración seleccionado en la barra superior, y envía las preguntas que escribas
            en la sección de Memoria IA al servidor del proyecto para generar respuestas de
            demostración.
          </p>
        </section>

        <section className="border-t pt-6 text-xs text-muted-foreground">
          <p>
            Código fuente publicado bajo <strong>Licencia MIT</strong>. Diseñado por{" "}
            <a
              href="https://www.ingeabogado.com/"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              José Andrés Dávila Lozano (ingeabogado®)
            </a>{" "}
            para{" "}
            <a
              href="https://30x.com/"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              Hackathon 30x
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}