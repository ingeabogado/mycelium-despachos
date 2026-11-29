import { Lock, Scale, Stethoscope, User, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DemoRole } from "@/lib/roles";

interface MatterNetworkMapProps {
  role: DemoRole;
  compact?: boolean;
}

export function MatterNetworkMap({ role, compact = false }: MatterNetworkMapProps) {
  const clinicalVisible = role === "psicologo";

  return (
    <div className="thread-line rounded-xl border bg-surface p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium tracking-widest text-mycelium-ink uppercase">
            Mapa relacional · Caso de estudio
          </p>
          <h3 className="font-editorial text-2xl text-foreground sm:text-3xl">
            Quién paga ≠ quién es atendido
          </h3>
        </div>
        <Badge variant="outline" className="border-primary/30 bg-mycelium-soft text-mycelium-ink">
          EXP-2026-041 · Multi-materia
        </Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1.2fr_auto_1fr] lg:items-center">
        {/* Cliente pagador */}
        <div className="rounded-lg border border-primary/25 bg-card p-4 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-mycelium-ink uppercase">
            <Wallet className="size-3.5" />
            Cliente (pagador)
          </div>
          <p className="text-base font-semibold text-foreground">Pablo Morales</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Tío de Juan. Cubre honorarios y recibe reporte mensual. No es parte del juicio.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant="secondary" className="text-[11px]">2 asuntos activos</Badge>
            <Badge variant="outline" className="text-[11px]">Saldo: $15,000 MXN</Badge>
          </div>
        </div>

        <div className="hidden text-center text-xs text-muted-foreground lg:block" aria-hidden="true">
          <div className="mx-auto h-px w-8 bg-primary/40" />
          <span className="mt-1 block text-[10px]">contrata y paga</span>
        </div>

        {/* Asunto central */}
        <div className="rounded-lg border-2 border-primary/40 bg-mycelium-soft/50 p-4">
          <p className="text-[11px] font-medium tracking-wide text-mycelium-ink uppercase">
            Asunto central
          </p>
          <p className="font-editorial mt-0.5 text-2xl text-foreground">
            Divorcio y protección de Juan
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge className="bg-primary text-primary-foreground">Familiar</Badge>
            <Badge className="bg-primary text-primary-foreground">Penal</Badge>
            <Badge variant="outline" className="border-primary/40 text-mycelium-ink">
              Psicología Clínica
            </Badge>
          </div>
          {!compact && (
            <div className="mt-3 grid gap-2 border-t border-primary/15 pt-3 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-1.5">
                <Scale className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <span>
                  <strong>Lic. Elena Ruiz</strong> · Familiar y Penal
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <Stethoscope className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <span>
                  <strong>Dr. Mateo Méndez</strong> · Contención clínica
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="hidden text-center text-xs text-muted-foreground lg:block" aria-hidden="true">
          <div className="mx-auto h-px w-8 bg-primary/40" />
          <span className="mt-1 block text-[10px]">actores</span>
        </div>

        {/* Actores y frontera clínica */}
        <div className="space-y-2.5">
          <div className="rounded-lg border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <User className="size-3.5 text-primary" /> Juan Morales
              </span>
              <Badge variant="secondary" className="text-[11px]">Beneficiario</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Recibe atención legal y psicológica; no paga honorarios.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Users className="size-3.5 text-muted-foreground" /> Laura Domínguez
              </span>
              <Badge variant="outline" className="text-[11px]">Contraparte</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Esposa de Juan; antecedentes de violencia familiar.
            </p>
          </div>

          <div
            className={`rounded-lg border p-3 text-xs ${
              clinicalVisible
                ? "border-primary/35 bg-mycelium-soft text-mycelium-ink"
                : "border-clinical-foreground/25 bg-clinical text-clinical-foreground"
            }`}
          >
            <div className="flex items-center gap-1.5 font-medium">
              <Lock className="size-3.5 shrink-0" />
              {clinicalVisible
                ? "Notas clínicas visibles (eres el Dr. Méndez)"
                : "Notas clínicas privadas bloqueadas para este rol"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}