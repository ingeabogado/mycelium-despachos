import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Lock, Send, ShieldCheck, Sparkles } from "lucide-react";
import { askMemoryAI } from "@/lib/despacho.functions";
import { useDemoRole } from "@/lib/roles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/memoria")({
  head: () => ({
    meta: [
      { title: "Pregúntale a la memoria · Mycelium para Despachos" },
      {
        name: "description",
        content: "Consulta en lenguaje natural la memoria verificada del despacho con control de privacidad por rol.",
      },
      { property: "og:title", content: "Pregúntale a la memoria · Mycelium para Despachos" },
      {
        property: "og:description",
        content: "Seguimiento de clientes inactivos, reporte mensual a Pablo sin datos clínicos y preparación de audiencia.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MemoriaPage,
});

const USE_CASES = [
  {
    id: "seguimiento",
    tag: "Caso de uso 1 · Seguimiento",
    title: "Clientes sin cita ni contacto en 2 semanas",
    prompt:
      "¿Qué clientes no han tenido cita ni contacto en 2 semanas? Dame la lista con su saldo pendiente y redacta un borrador breve de seguimiento para cada uno.",
  },
  {
    id: "reporte",
    tag: "Caso de uso 2 · Reporte al pagador",
    title: "Reporte mensual para Pablo (sin datos clínicos)",
    prompt:
      "Prepara el reporte mensual de noviembre para Pablo Morales sobre el asunto de Juan, con avances familiar y penal, citas y saldo pendiente, respetando la confidencialidad clínica.",
  },
  {
    id: "audiencia",
    tag: "Caso de uso 3 · Preparación de audiencia",
    title: "Audiencia del jueves + qué dijo el psicólogo",
    prompt:
      "¿Qué necesito llevar a la audiencia familiar del jueves 3 de diciembre para el asunto de Juan y qué dijo el psicólogo Dr. Méndez que sí puedo usar legalmente?",
  },
] as const;

interface ChatEntry {
  id: string;
  question: string;
  answer: string;
  roleLabel: string;
  blockedClinicalCount: number;
  citations: { title: string; source: string; visibility: string; verifiedAt: string }[];
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}

function FormattedMemoryAnswer({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed text-foreground/95">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 font-sans text-sm font-semibold text-foreground">
              {renderInlineBold(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={idx} className="font-editorial pt-3 text-2xl text-foreground">
              {renderInlineBold(line.slice(3))}
            </h3>
          );
        }
        if (line.startsWith("# ")) {
          return (
            <h2 key={idx} className="font-editorial pt-1 text-3xl text-foreground">
              {renderInlineBold(line.slice(2))}
            </h2>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <p key={idx} className="pl-4 before:mr-2 before:text-primary before:content-['•']">
              {renderInlineBold(line.slice(2))}
            </p>
          );
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

function MemoriaPage() {
  const { role, profile } = useDemoRole();
  const [question, setQuestion] = React.useState("");
  const [history, setHistory] = React.useState<ChatEntry[]>([]);

  const askMutation = useMutation({
    mutationFn: (q: string) => askMemoryAI({ data: { question: q, role } }),
    onSuccess: (res, q) => {
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          question: q,
          answer: res.answer,
          roleLabel: res.roleLabel,
          blockedClinicalCount: res.blockedClinicalCount,
          citations: res.citations,
        },
        ...prev,
      ]);
      setQuestion("");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "No pudimos consultar la memoria.");
    },
  });

  const submitQuestion = (text: string) => {
    const clean = text.trim();
    if (!clean || askMutation.isPending) return;
    setQuestion(clean);
    askMutation.mutate(clean);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="mb-8 border-b pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium tracking-widest text-mycelium-ink uppercase">
            Memoria viva con IA · Bóveda filtrada por rol
          </p>
          <Badge variant="outline" className="border-primary/35 bg-mycelium-soft text-mycelium-ink">
            Consultando como: {profile.label}
          </Badge>
        </div>
        <h1 className="mt-1 text-4xl text-foreground sm:text-5xl">Pregúntale a la memoria</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{profile.scopeSummary}</p>
      </header>

      {/* 3 casos de uso */}
      <section className="mb-8">
        <h2 className="mb-3 font-sans text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Los 3 casos de uso diarios · Haz clic para probar
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {USE_CASES.map((uc) => (
            <button
              key={uc.id}
              type="button"
              disabled={askMutation.isPending}
              onClick={() => submitQuestion(uc.prompt)}
              className="flex flex-col justify-between rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-mycelium-soft/35 disabled:opacity-60"
            >
              <div>
                <span className="text-[11px] font-medium text-mycelium-ink">{uc.tag}</span>
                <p className="mt-1 font-medium text-foreground">{uc.title}</p>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">“{uc.prompt}”</p>
            </button>
          ))}
        </div>
      </section>

      {/* Entrada de pregunta */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(question);
        }}
        className="mb-8 rounded-xl border bg-card p-4"
      >
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Pregunta algo real a la memoria del despacho (ej. ¿Cuál es el saldo pendiente de Pablo Morales?)"
          rows={3}
          className="border-none bg-transparent px-1 shadow-none focus-visible:ring-0"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5 text-primary" />
            Guardia previa: la IA solo recibe las notas autorizadas para {profile.shortLabel}.
          </span>
          <Button type="submit" disabled={askMutation.isPending || !question.trim()}>
            {askMutation.isPending ? (
              <>
                <Loader2 className="mr-1.5 size-4 animate-spin" /> Consultando bóveda...
              </>
            ) : (
              <>
                <Send className="mr-1.5 size-4" /> Consultar memoria
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Respuestas */}
      <section className="space-y-5">
        {history.length === 0 && !askMutation.isPending && (
          <div className="rounded-xl border border-dashed bg-surface p-8 text-center">
            <Sparkles className="mx-auto size-6 text-primary" />
            <p className="mt-2 font-medium text-foreground">
              Elige cualquiera de los 3 casos de uso arriba o escribe tu propia pregunta
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Prueba hacer la misma pregunta como <strong>Abogada</strong>, como{" "}
              <strong>Psicólogo</strong> y como <strong>Cliente (Pablo)</strong> cambiando el
              selector de rol en la barra superior.
            </p>
          </div>
        )}

        {history.map((entry) => (
          <article key={entry.id} className="rounded-xl border bg-card p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <p className="text-sm font-semibold text-foreground">“{entry.question}”</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="text-[11px]">
                  Rol: {entry.roleLabel}
                </Badge>
                {entry.blockedClinicalCount > 0 && (
                  <Badge className="bg-clinical text-clinical-foreground text-[11px] hover:bg-clinical">
                    <Lock className="mr-1 size-3" />
                    {entry.blockedClinicalCount} notas privadas excluidas antes de la IA
                  </Badge>
                )}
              </div>
            </div>

            <FormattedMemoryAnswer text={entry.answer} />

            {entry.citations.length > 0 && (
              <div className="mt-4 border-t pt-3">
                <p className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  Fuentes verificadas en la bóveda consultada
                </p>
                <div className="flex flex-wrap gap-2">
                  {entry.citations.map((c, idx) => (
                    <span
                      key={`${entry.id}-${idx}`}
                      className="inline-flex items-center gap-1 rounded-md border bg-surface px-2.5 py-1 text-[11px] text-foreground"
                    >
                      <ShieldCheck className="size-3 text-primary" />
                      {c.source} · {c.title} ({c.verifiedAt})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}