import * as React from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import {
  addMatterNote,
  getMatterDetail,
  toggleFollowUpStatus,
} from "@/lib/despacho.functions";
import {
  filterNotesForRole,
  formatMxn,
  JUAN_MATTER_ID,
  useDemoRole,
} from "@/lib/roles";
import { MatterNetworkMap } from "@/components/MatterNetworkMap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const matterDetailOptions = (matterId: string) =>
  queryOptions({
    queryKey: ["matter-detail", matterId],
    queryFn: () => getMatterDetail({ data: { matterId } }),
  });

export const Route = createFileRoute("/asuntos/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(matterDetailOptions(params.id));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.matter.title} · Mycelium para Despachos`
          : "Asunto · Mycelium para Despachos",
      },
      {
        name: "description",
        content: loaderData?.matter.summary ?? "Ficha completa del asunto en la memoria del despacho.",
      },
      {
        property: "og:title",
        content: loaderData ? loaderData.matter.title : "Ficha de asunto",
      },
      {
        property: "og:description",
        content: loaderData?.matter.summary ?? "Actores, materias, cobros y notas con control de visibilidad.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MatterDetailPage,
});

function MatterDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(matterDetailOptions(id));
  const { role, profile } = useDemoRole();

  const [noteTitle, setNoteTitle] = React.useState("");
  const [noteContent, setNoteContent] = React.useState("");
  const [noteVisibility, setNoteVisibility] = React.useState<"equipo" | "solo_autor" | "cliente">(
    role === "psicologo" ? "solo_autor" : "equipo",
  );
  const [showNoteForm, setShowNoteForm] = React.useState(false);

  const createNoteMutation = useMutation({
    mutationFn: () => {
      const author =
        data?.allProfessionals.find((p) => p.slug === profile.professionalSlug) ??
        data?.allProfessionals[0];
      if (!author) throw new Error("No se encontró el profesionista autor.");
      return addMatterNote({
        data: {
          matterId: id,
          authorProfessionalId: author.id,
          title: noteTitle,
          content: noteContent,
          visibility: noteVisibility,
          source: noteVisibility === "solo_autor" ? "Expediente clínico privado" : "Nota de consulta",
        },
      });
    },
    onSuccess: () => {
      toast.success("Nota archivada en la memoria del asunto.");
      setNoteTitle("");
      setNoteContent("");
      setShowNoteForm(false);
      queryClient.invalidateQueries({ queryKey: ["matter-detail", id] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar la nota.");
    },
  });

  const followUpMutation = useMutation({
    mutationFn: (vars: { id: string; nextStatus: "pendiente" | "completado" }) =>
      toggleFollowUpStatus({ data: vars }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matter-detail", id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-data"] });
    },
  });

  if (!data) return null;

  const mappedNotes = data.notes.map((n) => ({
    ...n,
    authorSlug: n.author?.slug ?? null,
  }));
  const { visible: visibleNotes, hiddenCount } = filterNotesForRole(role, mappedNotes);

  const totalBilled = data.charges.reduce((s, c) => s + Number(c.amount_mxn), 0);
  const totalPaid = data.charges.reduce((s, c) => s + Number(c.paid_mxn), 0);
  const totalBalance = Math.max(0, totalBilled - totalPaid);

  const visibilityLabel: Record<string, string> = {
    cliente: "Visible para cliente",
    equipo: "Solo equipo del asunto",
    solo_autor: "Confidencial · Solo autor",
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-6">
        <Link
          to="/tablero"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Volver al tablero
        </Link>
      </div>

      <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b pb-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{data.matter.code}</span>
            {data.subjects.map((sub) => (
              <Badge key={sub.id} className="bg-primary text-primary-foreground">
                {sub.name}
              </Badge>
            ))}
          </div>
          <h1 className="mt-2 text-4xl text-foreground sm:text-5xl">{data.matter.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{data.matter.summary}</p>
        </div>
        <Button asChild>
          <Link to="/memoria">
            <Sparkles className="mr-1.5 size-4" /> Consultar este asunto con IA
          </Link>
        </Button>
      </header>

      {id === JUAN_MATTER_ID && (
        <div className="mb-8">
          <MatterNetworkMap role={role} />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
        {/* Columna principal: Memoria / Notas con visibilidad + Citas */}
        <div className="space-y-8">
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl text-foreground">Memoria verificada del asunto</h2>
                <p className="text-xs text-muted-foreground">
                  Mostrando {visibleNotes.length} notas permitidas para <strong>{profile.label}</strong>
                </p>
              </div>
              {role !== "cliente_pablo" && (
                <Button size="sm" variant="outline" onClick={() => setShowNoteForm((v) => !v)}>
                  <Plus className="mr-1 size-3.5" /> Archivar nota
                </Button>
              )}
            </div>

            {hiddenCount > 0 && (
              <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-clinical-foreground/25 bg-clinical px-4 py-3 text-xs text-clinical-foreground">
                <Lock className="mt-0.5 size-4 shrink-0" />
                <div>
                  <strong>Guardia de confidencialidad activa:</strong> {hiddenCount}{" "}
                  {hiddenCount === 1 ? "nota privada está oculta" : "notas privadas están ocultas"}{" "}
                  para el rol <strong>{profile.shortLabel}</strong>. Cambia el selector de rol arriba
                  a <strong>Psicólogo (Dr. Méndez)</strong> para comprobar la diferencia.
                </div>
              </div>
            )}

            {showNoteForm && role !== "cliente_pablo" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createNoteMutation.mutate();
                }}
                className="mb-5 space-y-3 rounded-xl border bg-card p-4"
              >
                <Input
                  placeholder="Título de la nota (ej. Acuerdos tras sesión o audiencia)"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  required
                />
                <Textarea
                  placeholder="Escribe el hecho verificado, acuerdo o hallazgo..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  rows={3}
                  required
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(["equipo", "solo_autor", "cliente"] as const).map((vis) => (
                      <button
                        key={vis}
                        type="button"
                        onClick={() => setNoteVisibility(vis)}
                        className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                          noteVisibility === vis
                            ? "border-primary bg-mycelium-soft font-medium text-mycelium-ink"
                            : "bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {visibilityLabel[vis]}
                      </button>
                    ))}
                  </div>
                  <Button type="submit" size="sm" disabled={createNoteMutation.isPending}>
                    {createNoteMutation.isPending ? "Guardando..." : "Guardar en memoria"}
                  </Button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {visibleNotes.map((note) => (
                <article
                  key={note.id}
                  className={`rounded-xl border p-4 ${
                    note.visibility === "solo_autor"
                      ? "border-clinical-foreground/30 bg-clinical/40"
                      : "bg-card"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-sans text-base font-semibold text-foreground">
                      {note.title}
                    </h3>
                    <Badge
                      variant={note.visibility === "solo_autor" ? "destructive" : "secondary"}
                      className="text-[11px]"
                    >
                      {note.visibility === "solo_autor" && <Lock className="mr-1 size-3" />}
                      {visibilityLabel[note.visibility] ?? note.visibility}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/90">{note.content}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t pt-2.5 text-[11px] text-muted-foreground">
                    <span>Autor: {note.author?.name}</span>
                    <span>·</span>
                    <span>Fuente: {note.source}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-mycelium-ink">
                      <ShieldCheck className="size-3" /> Verificado {note.verified_at.slice(0, 10)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-2xl text-foreground">Línea de tiempo de citas</h2>
            <div className="space-y-2.5">
              {data.appointments.map((ap) => (
                <div key={ap.id} className="rounded-lg border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-mycelium-ink">
                      <Calendar className="size-3.5" />
                      {ap.starts_at.slice(0, 10)} · {ap.starts_at.slice(11, 16)} ({ap.duration_min} min)
                    </span>
                    <Badge variant={ap.status === "completada" ? "secondary" : "outline"}>
                      {ap.status}
                    </Badge>
                  </div>
                  <p className="mt-1 font-medium text-foreground">{ap.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {ap.professional?.name} · {ap.location} — {ap.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Columna lateral: Cliente pagador, Actores, Equipo, Cobros y Seguimientos */}
        <aside className="space-y-6">
          {data.client && (
            <section className="rounded-xl border border-primary/25 bg-card p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-mycelium-ink uppercase">
                <Wallet className="size-3.5" /> Cliente pagador y reportes
              </div>
              <p className="mt-1 text-lg font-semibold text-foreground">{data.client.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{data.client.relation_note}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Pagado</span>
                  <p className="font-semibold text-foreground">{formatMxn(totalPaid)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Saldo pendiente</span>
                  <p className="font-semibold text-amber-ink">{formatMxn(totalBalance)}</p>
                </div>
              </div>
              <div className="mt-3 space-y-1.5 border-t pt-3">
                {data.charges.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted-foreground">{ch.concept}</span>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {formatMxn(Number(ch.amount_mxn))} · {ch.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-xl border bg-card p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-mycelium-ink uppercase">
              <Users className="size-3.5" /> Actores del asunto
            </div>
            <ul className="space-y-3">
              {data.actors.map((item) => (
                <li key={item.id} className="border-b pb-2.5 last:border-none last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">{item.actor?.name}</span>
                    <Badge variant={item.is_client ? "default" : "secondary"} className="text-[10px]">
                      {item.role}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.relationship_note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border bg-card p-5">
            <h3 className="mb-3 font-sans text-xs font-medium text-mycelium-ink uppercase">
              Equipo multidisciplinario
            </h3>
            <ul className="space-y-2.5 text-sm">
              {data.professionals.map((mp) => (
                <li key={mp.id}>
                  <p className="font-medium text-foreground">{mp.professional?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {mp.professional?.specialty} · {mp.assignment_role}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {role !== "cliente_pablo" && (
            <section className="rounded-xl border bg-card p-5">
              <h3 className="mb-3 font-sans text-xs font-medium text-mycelium-ink uppercase">
                Seguimientos pendientes
              </h3>
              <ul className="space-y-2">
                {data.followUps.map((f) => {
                  const done = f.status === "completado";
                  return (
                    <li key={f.id}>
                      <button
                        type="button"
                        onClick={() =>
                          followUpMutation.mutate({
                            id: f.id,
                            nextStatus: done ? "pendiente" : "completado",
                          })
                        }
                        className="flex w-full items-start gap-2 rounded-md p-1.5 text-left text-xs transition-colors hover:bg-muted"
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                        ) : (
                          <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className={done ? "text-muted-foreground line-through" : "text-foreground"}>
                          {f.title}
                          <span className="block text-[11px] text-muted-foreground">
                            Vence {f.due_date} · {f.assignee?.name}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}