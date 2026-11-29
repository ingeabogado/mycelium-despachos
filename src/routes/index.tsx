import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import despachoHero from "@/assets/despacho-editorial.jpg";
import { MatterNetworkMap } from "@/components/MatterNetworkMap";
import { Button } from "@/components/ui/button";
import { JUAN_MATTER_ID, useDemoRole } from "@/lib/roles";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mycelium para Despachos · Memoria del despacho por consulta" },
      {
        name: "description",
        content:
          "Prototipo interactivo de Mycelium para despachos de abogados, psicólogos, médicos y fisioterapeutas con caso de estudio real.",
      },
      { property: "og:title", content: "Mycelium para Despachos · Memoria del despacho por consulta" },
      {
        property: "og:description",
        content:
          "Separa quién paga de quién es atendido, protege la confidencialidad clínica y consulta tu bóveda con IA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { role } = useDemoRole();

  return (
    <main>
      {/* Hero editorial full-bleed */}
      <section className="relative overflow-hidden border-b">
        <img
          src={despachoHero}
          alt="Escritorio editorial de un despacho multidisciplinario con expedientes atados con listón verde"
          width={1536}
          height={1024}
          className="h-[72vh] min-h-[460px] w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-foreground/82 via-foreground/58 to-foreground/20"
          aria-hidden="true"
        />
        <div className="absolute inset-0 mx-auto flex max-w-6xl items-end px-4 pb-12 sm:items-center sm:px-6 sm:pb-0">
          <div className="max-w-2xl text-primary-foreground">
            <p className="text-xs font-medium tracking-[0.2em] text-primary-foreground/80 uppercase">
              Mycelium · Despachos por consulta
            </p>
            <h1 className="mt-3 text-6xl leading-[0.98] sm:text-7xl">
              La memoria viva de tu despacho.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/90 sm:text-lg">
              Para abogados, psicólogos, médicos y fisioterapeutas. Un solo mapa que separa quién
              paga de quién es atendido, protege el secreto clínico y responde preguntas reales sin
              perseguir chats ni hojas de Excel.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/onboarding">
                  Iniciar onboarding (3 pasos) <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/memoria">
                  <Sparkles className="mr-1.5 size-4" /> Pregúntale a la memoria
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* El problema vs Mycelium */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl text-foreground sm:text-4xl">
              Información regada en cinco lugares e interrupciones constantes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Un expediente en Drive, cobros en Excel, citas en Calendar, seguimientos en WhatsApp y
              acuerdos en Gmail. Cuando un cliente pregunta cómo va el caso de su familiar, alguien
              tiene que interrumpir al abogado o al psicólogo — arriesgando mezclar datos clínicos
              confidenciales con el reporte de cobranza.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border-l-2 border-primary pl-4">
              <p className="text-sm font-semibold text-foreground">Bóveda como verdad</p>
              <p className="mt-1 text-xs text-muted-foreground">
                La IA lee de registros verificados con fecha, no de chats perdidos.
              </p>
            </div>
            <div className="border-l-2 border-primary pl-4">
              <p className="text-sm font-semibold text-foreground">Guardias por rol</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Bloqueo determinista antes de la IA: lo clínico nunca se filtra al pagador.
              </p>
            </div>
            <div className="border-l-2 border-primary pl-4">
              <p className="text-sm font-semibold text-foreground">Multi-materia</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Un asunto cruza Familiar, Penal y Psicología sin duplicar expedientes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Caso de estudio: Asunto Juan */}
      <section className="border-y bg-secondary/50 py-14 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <MatterNetworkMap role={role} />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Cambia el selector <strong>“Ver como”</strong> en la barra superior para ver cómo
              cambia el acceso entre la Abogada, el Psicólogo y el cliente pagador Pablo.
            </p>
            <Button asChild variant="outline">
              <Link to="/asuntos/$id" params={{ id: JUAN_MATTER_ID }}>
                Abrir expediente completo de Juan <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 3 casos de uso diarios */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl text-foreground sm:text-4xl">
              ¿Para qué se usa todos los días?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tres preguntas reales que el despacho le hace cada semana a su memoria verificada.
            </p>
          </div>
          <Button asChild>
            <Link to="/memoria">Probar con IA ahora</Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-5">
            <p className="text-xs font-medium text-mycelium-ink uppercase">01 · Seguimiento</p>
            <h3 className="mt-1.5 text-2xl text-foreground">
              “¿Qué clientes no han tenido cita ni contacto en 2 semanas?”
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Detecta a Mariana Torres (21 días) y Ana Benítez (19 días), cruza su saldo vencido y
              entrega un borrador de mensaje listo para enviar.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <p className="text-xs font-medium text-mycelium-ink uppercase">02 · Reporte al pagador</p>
            <h3 className="mt-1.5 text-2xl text-foreground">
              “Prepara el reporte mensual para Pablo del asunto de Juan”
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Resume avances de la vía familiar y penal, citas completadas y saldo de $15,000 MXN,
              excluyendo automáticamente las sesiones privadas del psicólogo.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <p className="text-xs font-medium text-mycelium-ink uppercase">03 · Audiencia</p>
            <h3 className="mt-1.5 text-2xl text-foreground">
              “¿Qué necesito para el jueves y qué dijo el psicólogo que sí puedo usar?”
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Arma el checklist de la audiencia familiar citando únicamente la constancia pericial
              autorizada por Juan, sin exponer su expediente clínico privado.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
