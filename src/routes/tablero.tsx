import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Calendar, Clock, ArrowRight, AlertCircle, Wallet, Briefcase, Users } from "lucide-react";
import { getDashboardData } from "@/lib/despacho.functions";
import {
  daysSince,
  formatMxn,
  JUAN_MATTER_ID,
  PABLO_CLIENT_ID,
  useDemoRole,
} from "@/lib/roles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const dashboardQueryOptions = queryOptions({
  queryKey: ["dashboard-data"],
  queryFn: () => getDashboardData(),
});

export const Route = createFileRoute("/tablero")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQueryOptions),
  head: () => ({
    meta: [
      { title: "Tablero del despacho · Mycelium para Despachos" },
      {
        name: "description",
        content: "Cartera de clientes, asuntos activos, agenda semanal y cobranza en tiempo real.",
      },
      { property: "og:title", content: "Tablero del despacho · Mycelium para Despachos" },
      {
        property: "og:description",
        content: "Cartera de clientes, asuntos activos, agenda semanal y cobranza en tiempo real.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TableroPage,
});

function TableroPage() {
  const { data } = useSuspenseQuery(dashboardQueryOptions);
  const { role, profile } = useDemoRole();

  const clientsById = new Map(data.clients.map((c) => [c.id, c]));
  const subjectsById = new Map(data.subjects.map((s) => [s.id, s]));
  const prosById = new Map(data.professionals.map((p) => [p.id, p]));

  const visibleMatters =
    role === "cliente_pablo"
      ? data.matters.filter((m) => m.client_id === PABLO_CLIENT_ID)
      : data.matters;
  const visibleMatterIds = new Set(visibleMatters.map((m) => m.id));

  const visibleClients =
    role === "cliente_pablo"
      ? data.clients.filter((c) => c.id === PABLO_CLIENT_ID)
      : data.clients;

  const visibleCharges = data.charges.filter((c) => visibleMatterIds.has(c.matter_id));
  const totalPending = visibleCharges.reduce(
    (acc, ch) => acc + Math.max(0, Number(ch.amount_mxn) - Number(ch.paid_mxn)),
    0,
  );

  const upcomingAppointments = data.appointments.filter(
    (ap) => visibleMatterIds.has(ap.matter_id) && ap.status === "programada",
  );

  const refDate = new Date("2026-11-29T16:30:00Z");
  const staleClients = visibleClients.filter((c) => daysSince(c.last_contact_at, refDate) >= 14);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest text-mycelium-ink uppercase">
            Vista activa · {profile.label}
          </p>
          <h1 className="mt-1 text-4xl text-foreground sm:text-5xl">Tablero del despacho</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{profile.scopeSummary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/asuntos/$id" params={{ id: JUAN_MATTER_ID }}>
              Abrir caso Juan
            </Link>
          </Button>
          <Button asChild>
            <Link to="/memoria">
              Pregúntale a la memoria <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Asuntos activos</span>
            <Briefcase className="size-4 text-primary" />
          </div>
          <p className="font-editorial mt-2 text-4xl text-foreground">{visibleMatters.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {role === "cliente_pablo" ? "Contratados por Pablo Morales" : "Multi-materia y multidisciplinarios"}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Clientes pagadores</span>
            <Users className="size-4 text-primary" />
          </div>
          <p className="font-editorial mt-2 text-4xl text-foreground">{visibleClients.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {staleClients.length > 0
              ? `${staleClients.length} sin contacto hace +14 días`
              : "Todos con contacto reciente"}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Citas programadas</span>
            <Calendar className="size-4 text-primary" />
          </div>
          <p className="font-editorial mt-2 text-4xl text-foreground">{upcomingAppointments.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Próxima semana · Consultorios y juzgado</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Cobranza pendiente</span>
            <Wallet className="size-4 text-primary" />
          </div>
          <p className="font-editorial mt-2 text-4xl text-foreground">{formatMxn(totalPending)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Vinculada al cliente pagador</p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        {/* Asuntos */}
        <section>
          <h2 className="mb-4 text-2xl text-foreground">Asuntos activos</h2>
          <div className="space-y-3">
            {visibleMatters.map((matter) => {
              const client = clientsById.get(matter.client_id);
              const subjects = data.matterSubjects
                .filter((ms) => ms.matter_id === matter.id)
                .map((ms) => subjectsById.get(ms.subject_id))
                .filter((s): s is NonNullable<typeof s> => Boolean(s));
              const team = data.matterProfessionals
                .filter((mp) => mp.matter_id === matter.id)
                .map((mp) => prosById.get(mp.professional_id))
                .filter((p): p is NonNullable<typeof p> => Boolean(p));
              const matterPending = data.charges
                .filter((ch) => ch.matter_id === matter.id)
                .reduce((s, ch) => s + Math.max(0, Number(ch.amount_mxn) - Number(ch.paid_mxn)), 0);
              const isJuan = matter.id === JUAN_MATTER_ID;

              return (
                <Link
                  key={matter.id}
                  to="/asuntos/$id"
                  params={{ id: matter.id }}
                  className={`block rounded-xl border p-5 transition-colors hover:border-primary/50 ${
                    isJuan ? "border-primary/35 bg-mycelium-soft/40" : "bg-card"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{matter.code}</span>
                        {isJuan && (
                          <Badge className="bg-primary text-primary-foreground text-[11px]">
                            Caso de estudio
                          </Badge>
                        )}
                      </div>
                      <h3 className="mt-1 text-2xl text-foreground">{matter.title}</h3>
                    </div>
                    {matterPending > 0 ? (
                      <Badge variant="outline" className="border-amber-ink/30 bg-amber-soft text-amber-ink">
                        Por cobrar: {formatMxn(matterPending)}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Al corriente</Badge>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-muted-foreground">{matter.summary}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-medium text-foreground">Paga: {client?.name}</span>
                      <span className="text-muted-foreground">·</span>
                      {subjects.map((sub) => (
                        <Badge key={sub.id} variant="secondary" className="text-[11px]">
                          {sub.name}
                        </Badge>
                      ))}
                    </div>
                    <span className="text-muted-foreground">
                      {team.map((t) => t.name).join(" · ")}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Agenda y alertas */}
        <aside className="space-y-6">
          <div>
            <h2 className="mb-3 text-2xl text-foreground">Agenda próxima</h2>
            <div className="space-y-2.5">
              {upcomingAppointments.map((ap) => {
                const pro = prosById.get(ap.professional_id);
                return (
                  <Link
                    key={ap.id}
                    to="/asuntos/$id"
                    params={{ id: ap.matter_id }}
                    className="block rounded-lg border bg-card p-3.5 transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-mycelium-ink">
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="size-3.5" />
                        {ap.starts_at.slice(0, 10)} · {ap.starts_at.slice(11, 16)}
                      </span>
                      <Badge variant="outline" className="text-[10px]">{ap.modality}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-medium text-foreground">{ap.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {pro?.name} · {ap.location}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          {staleClients.length > 0 && (
            <div className="rounded-xl border border-amber-ink/25 bg-amber-soft/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-ink">
                <AlertCircle className="size-4" />
                Clientes sin contacto en +14 días
              </div>
              <ul className="mt-2.5 space-y-2 text-xs text-foreground">
                {staleClients.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2 border-t border-amber-ink/15 pt-2">
                    <span>
                      <strong>{c.name}</strong>
                      <span className="block text-muted-foreground">{c.relation_note}</span>
                    </span>
                    <Badge variant="outline" className="shrink-0 border-amber-ink/30 text-amber-ink">
                      {daysSince(c.last_contact_at, refDate)} días
                    </Badge>
                  </li>
                ))}
              </ul>
              <Button asChild size="sm" variant="outline" className="mt-3 w-full">
                <Link to="/memoria">Redactar seguimientos con Mycelium</Link>
              </Button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}