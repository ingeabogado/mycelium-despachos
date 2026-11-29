import * as React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  FileSpreadsheet,
  FolderOpen,
  Lock,
  Mail,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { JUAN_MATTER_ID } from "@/lib/roles";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding · Mycelium para Despachos" },
      {
        name: "description",
        content: "Entrevista inicial, mapa de fuentes de información y vista del Día 1 en Mycelium.",
      },
      { property: "og:title", content: "Onboarding · Mycelium para Despachos" },
      {
        property: "og:description",
        content: "Conecta tus fuentes y descubre el valor de la memoria del despacho desde el primer día.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OnboardingPage,
});

const SOURCES = [
  {
    id: "gmail",
    name: "Gmail / Correo",
    icon: Mail,
    example: "Correos con Pablo Morales y acuses de juzgado",
    mapsTo: "Cliente (pagador) + Notas de seguimiento",
  },
  {
    id: "whatsapp",
    name: "WhatsApp Business",
    icon: MessageSquare,
    example: "Mensajes de confirmación y alertas de 14+ días sin contacto",
    mapsTo: "Actores + Fecha de último contacto",
  },
  {
    id: "calendar",
    name: "Google Calendar",
    icon: Calendar,
    example: "Audiencia jueves 3 dic, sesiones de psicología y fisioterapia",
    mapsTo: "Citas vinculadas por Asunto y Profesionista",
  },
  {
    id: "excel",
    name: "Excel de cobranza",
    icon: FileSpreadsheet,
    example: "Igualas, anticipos y saldos pendientes de clientes",
    mapsTo: "Cobros al Cliente pagador (separado del beneficiario)",
  },
  {
    id: "drive",
    name: "Expedientes en Drive",
    icon: FolderOpen,
    example: "Carpeta penal CI-VF-2026-883, constancias periciales",
    mapsTo: "Materias (Familiar / Penal) + Reglas de visibilidad",
  },
] as const;

function OnboardingPage() {
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [specialty, setSpecialty] = React.useState("Despacho multidisciplinario (Legal + Psicología)");
  const [teamSize, setTeamSize] = React.useState("2 a 5 profesionistas");
  const [billing, setBilling] = React.useState("Iguala mensual + sesiones por paquete");
  const [painPoint, setPainPoint] = React.useState("Separar reportes al pagador de notas clínicas privadas");
  const [connected, setConnected] = React.useState<Record<string, boolean>>({
    gmail: true,
    whatsapp: true,
    calendar: true,
    excel: true,
    drive: true,
  });

  const connectedCount = Object.values(connected).filter(Boolean).length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-8 border-b pb-6">
        <p className="text-xs font-medium tracking-widest text-mycelium-ink uppercase">
          Recorrido de arranque · 3 pasos
        </p>
        <h1 className="mt-1 text-4xl text-foreground sm:text-5xl">
          ¿Cómo arranca Mycelium en tu despacho?
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          En menos de cinco minutos entendemos cómo trabajas, mapeamos dónde vive tu información y
          armamos tu memoria verificada desde el Día 1.
        </p>

        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Pasos de onboarding">
          {[
            { n: 1 as const, label: "1. Entrevista inicial" },
            { n: 2 as const, label: "2. Mapa de fuentes" },
            { n: 3 as const, label: "3. Tu Día 1 en Mycelium" },
          ].map((item) => (
            <button
              key={item.n}
              type="button"
              onClick={() => setStep(item.n)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                step === item.n
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {step === 1 && (
        <section className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border bg-card p-5">
              <p className="text-sm font-semibold text-foreground">¿Qué tipo de despacho atiendes?</p>
              <div className="mt-3 space-y-2">
                {[
                  "Despacho multidisciplinario (Legal + Psicología)",
                  "Despacho jurídico (Familiar, Penal, Civil)",
                  "Consultorio psicológico o médico",
                  "Clínica de fisioterapia y rehabilitación",
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpecialty(opt)}
                    className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                      specialty === opt
                        ? "border-primary bg-mycelium-soft text-mycelium-ink font-medium"
                        : "bg-background text-foreground hover:bg-muted/60"
                    }`}
                  >
                    <span>{opt}</span>
                    {specialty === opt && <Check className="size-4 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-xl border bg-card p-5">
                <p className="text-sm font-semibold text-foreground">Tamaño del equipo</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Solo yo", "2 a 5 profesionistas", "6 a 15 profesionistas"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTeamSize(opt)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                        teamSize === opt
                          ? "border-primary bg-mycelium-soft text-mycelium-ink"
                          : "bg-background text-muted-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border bg-card p-5">
                <p className="text-sm font-semibold text-foreground">¿Cómo cobras normalmente?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    "Iguala mensual + sesiones por paquete",
                    "Por consulta individual",
                    "Anticipo + hitos procesales",
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setBilling(opt)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                        billing === opt
                          ? "border-primary bg-mycelium-soft text-mycelium-ink"
                          : "bg-background text-muted-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border bg-card p-5">
                <p className="text-sm font-semibold text-foreground">¿Qué te quita más tiempo hoy?</p>
                <div className="mt-3 space-y-2">
                  {[
                    "Separar reportes al pagador de notas clínicas privadas",
                    "Perseguir clientes que dejaron de agendar o pagar",
                    "Preparar audiencias o consultas buscando en chats y Drive",
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPainPoint(opt)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs ${
                        painPoint === opt
                          ? "border-primary bg-mycelium-soft text-mycelium-ink font-medium"
                          : "bg-background text-muted-foreground"
                      }`}
                    >
                      <span>{opt}</span>
                      {painPoint === opt && <Check className="size-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={() => setStep(2)}>
              Continuar al mapa de fuentes <ArrowRight className="ml-1.5 size-4" />
            </Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-6">
          <div className="rounded-xl border border-primary/25 bg-mycelium-soft/45 p-5 text-sm">
            <p className="font-semibold text-mycelium-ink">
              Conexión simulada de fuentes ({connectedCount} de {SOURCES.length} activas)
            </p>
            <p className="mt-1 text-xs text-foreground/80">
              Mycelium no reemplaza tus herramientas: indexa dónde vive cada dato y lo estructura en{" "}
              <strong>Cliente (pagador) → Asunto → Actores → Materias</strong> con reglas de
              confidencialidad desde el origen.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {SOURCES.map((src) => {
              const Icon = src.icon;
              const isOn = Boolean(connected[src.id]);
              return (
                <div
                  key={src.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    isOn ? "border-primary/40 bg-card" : "bg-muted/40 opacity-75"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-mycelium-soft text-mycelium-ink">
                        <Icon className="size-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{src.name}</p>
                        <p className="text-xs text-muted-foreground">{src.example}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={isOn ? "secondary" : "outline"}
                      onClick={() =>
                        setConnected((prev) => ({ ...prev, [src.id]: !prev[src.id] }))
                      }
                    >
                      {isOn ? "Conectado" : "Conectar"}
                    </Button>
                  </div>
                  <p className="mt-3 border-t pt-2.5 text-xs text-mycelium-ink">
                    Clasifica en: <strong>{src.mapsTo}</strong>
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              Volver a entrevista
            </Button>
            <Button onClick={() => setStep(3)}>
              Ver mi Día 1 poblado <ArrowRight className="ml-1.5 size-4" />
            </Button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-6">
          <div className="rounded-xl border border-primary/35 bg-mycelium-soft/50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge className="bg-primary text-primary-foreground">Día 1 listo · Bóveda inicial</Badge>
              <span className="text-xs text-mycelium-ink">
                Perfil: {specialty} · {teamSize}
              </span>
            </div>
            <h2 className="mt-3 text-3xl text-foreground">
              Así despierta tu despacho en el primer día con Mycelium
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sin llenar formularios eternos: Mycelium ya vinculó el caso de Juan con su tío Pablo
              como pagador, separó la vía familiar de la penal y protegió las notas clínicas del Dr.
              Méndez.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-amber-ink/25 bg-amber-soft/60 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-ink">
                <AlertTriangle className="size-4" /> Alerta 1 · Reporte mensual
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">
                Pablo Morales espera su reporte de noviembre
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Saldo pendiente $15,000 MXN. El borrador excluye automáticamente 2 notas clínicas
                privadas de Juan.
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-mycelium-ink">
                <Calendar className="size-4" /> Alerta 2 · Audiencia jueves 3 dic
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">
                Falta recoger copia certificada de carpeta penal
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                La constancia psicológica autorizada del Dr. Méndez ya está lista en la bóveda.
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-clinical-foreground">
                <Lock className="size-4" /> Alerta 3 · Cartera inactiva
              </div>
              <p className="mt-2 text-sm font-medium text-foreground">
                2 clientes llevan +14 días sin cita ni respuesta
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Mariana Torres (21 días) y Ana Benítez (19 días), ambos con saldo vencido.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
            <Button variant="outline" onClick={() => setStep(2)}>
              Ajustar fuentes
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/tablero">Ir al tablero</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/asuntos/$id" params={{ id: JUAN_MATTER_ID }}>
                  Explorar ficha de Juan
                </Link>
              </Button>
              <Button asChild>
                <Link to="/memoria">
                  <Sparkles className="mr-1.5 size-4" /> Probar los 3 casos de uso con IA
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}