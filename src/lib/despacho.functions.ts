import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import type { Database } from "@/integrations/supabase/types";
import {
  canRoleViewNote,
  daysSince,
  formatMxn,
  ROLE_PROFILES,
  type DemoRole,
} from "@/lib/roles";

function createServerSupabase() {
  const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    throw new Error("Configuración de base de datos no disponible en el servidor.");
  }
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const getDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  const sb = createServerSupabase();
  const [
    clientsRes,
    mattersRes,
    subjectsRes,
    matterSubjectsRes,
    professionalsRes,
    matterProsRes,
    actorsRes,
    matterActorsRes,
    appointmentsRes,
    chargesRes,
    followUpsRes,
    notesRes,
  ] = await Promise.all([
    sb.from("clients").select("*").order("name"),
    sb.from("matters").select("*").order("opened_at", { ascending: false }),
    sb.from("subjects").select("*"),
    sb.from("matter_subjects").select("*"),
    sb.from("professionals").select("*"),
    sb.from("matter_professionals").select("*"),
    sb.from("actors").select("*"),
    sb.from("matter_actors").select("*"),
    sb.from("appointments").select("*").order("starts_at", { ascending: true }),
    sb.from("charges").select("*").order("due_date", { ascending: true }),
    sb.from("follow_ups").select("*").order("due_date", { ascending: true }),
    sb.from("notes").select("*").order("created_at", { ascending: false }),
  ]);

  return {
    clients: clientsRes.data ?? [],
    matters: mattersRes.data ?? [],
    subjects: subjectsRes.data ?? [],
    matterSubjects: matterSubjectsRes.data ?? [],
    professionals: professionalsRes.data ?? [],
    matterProfessionals: matterProsRes.data ?? [],
    actors: actorsRes.data ?? [],
    matterActors: matterActorsRes.data ?? [],
    appointments: appointmentsRes.data ?? [],
    charges: chargesRes.data ?? [],
    followUps: followUpsRes.data ?? [],
    notes: notesRes.data ?? [],
  };
});

export const getMatterDetail = createServerFn({ method: "GET" })
  .inputValidator((input: { matterId: string }) => input)
  .handler(async ({ data }) => {
    const sb = createServerSupabase();
    const { data: matter } = await sb
      .from("matters")
      .select("*")
      .eq("id", data.matterId)
      .maybeSingle();

    if (!matter) return null;

    const [
      clientRes,
      matterActorsRes,
      actorsRes,
      matterSubjectsRes,
      subjectsRes,
      matterProsRes,
      prosRes,
      appointmentsRes,
      chargesRes,
      notesRes,
      followUpsRes,
    ] = await Promise.all([
      sb.from("clients").select("*").eq("id", matter.client_id).maybeSingle(),
      sb.from("matter_actors").select("*").eq("matter_id", matter.id),
      sb.from("actors").select("*"),
      sb.from("matter_subjects").select("*").eq("matter_id", matter.id),
      sb.from("subjects").select("*"),
      sb.from("matter_professionals").select("*").eq("matter_id", matter.id),
      sb.from("professionals").select("*"),
      sb.from("appointments").select("*").eq("matter_id", matter.id).order("starts_at"),
      sb.from("charges").select("*").eq("matter_id", matter.id).order("due_date"),
      sb.from("notes").select("*").eq("matter_id", matter.id).order("created_at", { ascending: false }),
      sb.from("follow_ups").select("*").eq("matter_id", matter.id).order("due_date"),
    ]);

    const actorsById = new Map((actorsRes.data ?? []).map((a) => [a.id, a]));
    const subjectsById = new Map((subjectsRes.data ?? []).map((s) => [s.id, s]));
    const prosById = new Map((prosRes.data ?? []).map((p) => [p.id, p]));

    return {
      matter,
      client: clientRes.data,
      actors: (matterActorsRes.data ?? [])
        .map((ma) => ({
          ...ma,
          actor: actorsById.get(ma.actor_id) ?? null,
        }))
        .filter((x) => x.actor !== null),
      subjects: (matterSubjectsRes.data ?? [])
        .map((ms) => subjectsById.get(ms.subject_id) ?? null)
        .filter((s): s is NonNullable<typeof s> => s !== null),
      professionals: (matterProsRes.data ?? [])
        .map((mp) => ({
          ...mp,
          professional: prosById.get(mp.professional_id) ?? null,
        }))
        .filter((x) => x.professional !== null),
      appointments: (appointmentsRes.data ?? []).map((ap) => ({
        ...ap,
        professional: prosById.get(ap.professional_id) ?? null,
      })),
      charges: chargesRes.data ?? [],
      notes: (notesRes.data ?? []).map((n) => ({
        ...n,
        author: prosById.get(n.author_professional_id) ?? null,
      })),
      followUps: (followUpsRes.data ?? []).map((f) => ({
        ...f,
        assignee: prosById.get(f.assigned_professional_id) ?? null,
      })),
      allProfessionals: prosRes.data ?? [],
    };
  });

export const addMatterNote = createServerFn({ method: "POST" })
  .inputValidator(
    (input: {
      matterId: string;
      authorProfessionalId: string;
      title: string;
      content: string;
      visibility: "equipo" | "solo_autor" | "cliente";
      source: string;
    }) => input,
  )
  .handler(async ({ data }) => {
    const title = data.title.trim();
    const content = data.content.trim();
    if (!title || !content) {
      throw new Error("El título y el contenido de la nota son obligatorios.");
    }
    const sb = createServerSupabase();
    const { data: inserted, error } = await sb
      .from("notes")
      .insert({
        matter_id: data.matterId,
        author_professional_id: data.authorProfessionalId,
        title,
        content,
        visibility: data.visibility,
        source: data.source.trim() || "Nota de consulta",
        verified_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return inserted;
  });

export const toggleFollowUpStatus = createServerFn({ method: "POST" })
  .inputValidator((input: { id: string; nextStatus: "pendiente" | "completado" }) => input)
  .handler(async ({ data }) => {
    const sb = createServerSupabase();
    const { data: updated, error } = await sb
      .from("follow_ups")
      .update({ status: data.nextStatus })
      .eq("id", data.id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return updated;
  });

export const askMemoryAI = createServerFn({ method: "POST" })
  .inputValidator((input: { question: string; role: DemoRole }) => input)
  .handler(async ({ data }) => {
    const question = data.question.trim();
    if (!question) {
      throw new Error("Escribe una pregunta para consultar la memoria del despacho.");
    }

    const sb = createServerSupabase();
    const [clientsRes, mattersRes, prosRes, subjectsRes, matterSubjectsRes, actorsRes, matterActorsRes, apptsRes, chargesRes, notesRes, followUpsRes] =
      await Promise.all([
        sb.from("clients").select("*"),
        sb.from("matters").select("*"),
        sb.from("professionals").select("*"),
        sb.from("subjects").select("*"),
        sb.from("matter_subjects").select("*"),
        sb.from("actors").select("*"),
        sb.from("matter_actors").select("*"),
        sb.from("appointments").select("*").order("starts_at"),
        sb.from("charges").select("*").order("due_date"),
        sb.from("notes").select("*").order("created_at", { ascending: false }),
        sb.from("follow_ups").select("*").order("due_date"),
      ]);

    const roleProfile = ROLE_PROFILES[data.role];
    const prosById = new Map((prosRes.data ?? []).map((p) => [p.id, p]));
    const clientsById = new Map((clientsRes.data ?? []).map((c) => [c.id, c]));
    const subjectsById = new Map((subjectsRes.data ?? []).map((s) => [s.id, s]));
    const actorsById = new Map((actorsRes.data ?? []).map((a) => [a.id, a]));

    const allMatters = mattersRes.data ?? [];
    const visibleMatters =
      data.role === "cliente_pablo"
        ? allMatters.filter((m) => clientsById.get(m.client_id)?.name === "Pablo Morales")
        : allMatters;
    const visibleMatterIds = new Set(visibleMatters.map((m) => m.id));

    const allNotesInScope = (notesRes.data ?? []).filter((n) => visibleMatterIds.has(n.matter_id));
    let blockedClinicalCount = 0;
    const allowedNotes = allNotesInScope.filter((n) => {
      const author = prosById.get(n.author_professional_id);
      const allowed = canRoleViewNote(data.role, {
        visibility: n.visibility,
        authorSlug: author?.slug ?? null,
      });
      if (!allowed) blockedClinicalCount += 1;
      return allowed;
    });

    const visibleClients =
      data.role === "cliente_pablo"
        ? (clientsRes.data ?? []).filter((c) => c.name === "Pablo Morales")
        : (clientsRes.data ?? []);

    const today = new Date("2026-11-29T16:30:00Z");
    const clientsContext = visibleClients
      .map((c) => {
        const days = daysSince(c.last_contact_at, today);
        return `- Cliente: ${c.name} (${c.email}, ${c.phone}) | Último contacto: hace ${days} días (${c.last_contact_at.slice(0, 10)}) | Nota: ${c.relation_note}`;
      })
      .join("\n");

    const mattersContext = visibleMatters
      .map((m) => {
        const client = clientsById.get(m.client_id);
        const subs = (matterSubjectsRes.data ?? [])
          .filter((ms) => ms.matter_id === m.id)
          .map((ms) => subjectsById.get(ms.subject_id)?.name)
          .filter(Boolean)
          .join(", ");
        const acts = (matterActorsRes.data ?? [])
          .filter((ma) => ma.matter_id === m.id)
          .map((ma) => {
            const a = actorsById.get(ma.actor_id);
            return `${a?.name ?? "Actor"} (${ma.role}${ma.is_client ? ", es cliente pagador" : ", no paga"})`;
          })
          .join("; ");
        return `- [${m.code}] ${m.title} | Cliente pagador: ${client?.name ?? ""} | Materias: ${subs} | Actores: ${acts} | Próximo hito: ${m.next_milestone} (${m.next_milestone_date ?? "sin fecha"}) | Resumen: ${m.summary}`;
      })
      .join("\n");

    const chargesContext = (chargesRes.data ?? [])
      .filter((ch) => visibleMatterIds.has(ch.matter_id))
      .map((ch) => {
        const pending = Number(ch.amount_mxn) - Number(ch.paid_mxn);
        const client = clientsById.get(ch.client_id);
        return `- Cobro a ${client?.name ?? ""}: ${ch.concept} | Total: ${formatMxn(Number(ch.amount_mxn))} | Pagado: ${formatMxn(Number(ch.paid_mxn))} | Saldo pendiente: ${formatMxn(pending)} | Vence: ${ch.due_date} | Estado: ${ch.status}`;
      })
      .join("\n");

    const apptsContext = (apptsRes.data ?? [])
      .filter((ap) => visibleMatterIds.has(ap.matter_id))
      .map((ap) => {
        const pro = prosById.get(ap.professional_id);
        return `- Cita (${ap.status}): ${ap.title} | ${ap.starts_at.slice(0, 16).replace("T", " ")} | Con: ${pro?.name ?? ""} | Lugar: ${ap.location} | ${ap.summary}`;
      })
      .join("\n");

    const notesContext = allowedNotes
      .map((n) => {
        const author = prosById.get(n.author_professional_id);
        return `- [Fuente: ${n.source} · ${author?.name ?? ""} · visibilidad: ${n.visibility} · verificado: ${n.verified_at.slice(0, 10)}] ${n.title}: ${n.content}`;
      })
      .join("\n");

    const followUpsContext = (followUpsRes.data ?? [])
      .filter((f) => visibleMatterIds.has(f.matter_id))
      .map((f) => `- Seguimiento (${f.status}, ${f.priority}): ${f.title} | Vence: ${f.due_date}`)
      .join("\n");

    const systemInstructions = `Eres Mycelium, la memoria verificada de un despacho multidisciplinario por consulta (abogados, psicólogos, médicos y fisioterapeutas).
Fecha actual de referencia: domingo 29 de noviembre de 2026.
Usuario activo que consulta: ${roleProfile.label} (${roleProfile.subtitle}).
Reglas estrictas:
1. Responde SOLO con los datos de la bóveda filtrada abajo. Nunca inventes hechos, fechas, montos ni datos clínicos.
2. Respeta la separación clave del modelo: el CLIENTE es quien paga y recibe reportes; los ACTORES son quienes participan en el asunto (ej. Pablo Morales paga y recibe reportes; Juan Morales es el beneficiario).
3. Si el usuario pregunta por información clínica privada que no está en su bóveda filtrada, explica con claridad que fue protegida por confidencialidad clínica y menciona únicamente lo que sí está autorizado.
4. Cita explícitamente las fuentes usadas entre corchetes (por ejemplo [Constancia pericial firmada], [Correo inicial (Gmail)], [Carpeta penal CI-VF-2026-883]).
5. Cuando te pidan un reporte, borrador de seguimiento o checklist, entrégalo listo para usar, claro, estructurado y en español natural.`;

    const vaultPrompt = `BÓVEDA VERIFICADA PARA ${roleProfile.label.toUpperCase()} (${blockedClinicalCount} notas privadas excluidas por guardia de visibilidad):

CLIENTES:
${clientsContext}

ASUNTOS:
${mattersContext}

COBROS Y SALDOS:
${chargesContext}

CITAS:
${apptsContext}

SEGUIMIENTOS:
${followUpsContext}

NOTAS AUTORIZADAS:
${notesContext}

PREGUNTA DEL USUARIO:
${question}`;

    try {
      const response = await generateResponse({
        model: "openai/gpt-6.1-sol",
        instructions: systemInstructions,
        input: vaultPrompt,
      });

      const textParts: string[] = [];
      for (const item of response.output ?? []) {
        if (item.type === "message" && Array.isArray(item.content)) {
          for (const part of item.content) {
            if (part.type === "output_text" && typeof part.text === "string") {
              textParts.push(part.text);
            }
          }
        }
      }

      const answer =
        textParts.join("\n").trim() ||
        "No se obtuvo respuesta de la memoria en este intento. Intenta formular la pregunta nuevamente.";

      const citations = allowedNotes.slice(0, 4).map((n) => ({
        title: n.title,
        source: n.source,
        visibility: n.visibility,
        verifiedAt: n.verified_at.slice(0, 10),
      }));

      return {
        answer,
        citations,
        blockedClinicalCount,
        roleLabel: roleProfile.label,
      };
    } catch (err) {
      if (err instanceof GatewayError) {
        throw new Error(`No pudimos consultar la IA en este momento (${err.code}). Intenta de nuevo.`);
      }
      throw err;
    }
  });