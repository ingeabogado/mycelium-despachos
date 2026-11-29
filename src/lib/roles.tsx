import * as React from "react";

export type DemoRole = "abogada" | "psicologo" | "cliente_pablo";

export interface RoleProfile {
  id: DemoRole;
  label: string;
  shortLabel: string;
  subtitle: string;
  professionalSlug: string | null;
  scopeSummary: string;
}

export const ROLE_PROFILES: Record<DemoRole, RoleProfile> = {
  abogada: {
    id: "abogada",
    label: "Lic. Elena Ruiz",
    shortLabel: "Abogada",
    subtitle: "Abogada titular · Familiar y Penal",
    professionalSlug: "abogada",
    scopeSummary: "Ve notas de equipo y de cliente. Las notas clínicas privadas del psicólogo quedan bloqueadas.",
  },
  psicologo: {
    id: "psicologo",
    label: "Dr. Mateo Méndez",
    shortLabel: "Psicólogo",
    subtitle: "Psicólogo clínico · Peritaje",
    professionalSlug: "psicologo",
    scopeSummary: "Ve sus notas clínicas privadas (solo autor), las notas de equipo y los reportes de cliente.",
  },
  cliente_pablo: {
    id: "cliente_pablo",
    label: "Pablo Morales",
    shortLabel: "Cliente (Pablo)",
    subtitle: "Cliente pagador · Tío de Juan",
    professionalSlug: null,
    scopeSummary: "Ve solo sus asuntos, estado de cuenta y reportes marcados para cliente. Nunca ve notas internas ni clínicas.",
  },
};

export const JUAN_MATTER_ID = "55555555-5555-4555-8555-555555555501";
export const PABLO_CLIENT_ID = "33333333-3333-4333-8333-333333333301";

export interface NoteVisibilityInput {
  visibility: string;
  authorSlug?: string | null;
}

export function canRoleViewNote(role: DemoRole, note: NoteVisibilityInput): boolean {
  if (role === "cliente_pablo") {
    return note.visibility === "cliente";
  }
  if (note.visibility === "cliente" || note.visibility === "equipo") {
    return true;
  }
  if (note.visibility === "solo_autor") {
    const profile = ROLE_PROFILES[role];
    return Boolean(profile.professionalSlug && note.authorSlug === profile.professionalSlug);
  }
  return false;
}

export function filterNotesForRole<T extends NoteVisibilityInput>(
  role: DemoRole,
  notes: T[],
): { visible: T[]; hiddenCount: number } {
  const visible = notes.filter((n) => canRoleViewNote(role, n));
  return { visible, hiddenCount: notes.length - visible.length };
}

export function daysSince(isoDate: string, now: Date = new Date()): number {
  const then = new Date(isoDate).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.max(0, Math.floor((now.getTime() - then) / (1000 * 60 * 60 * 24)));
}

export function formatMxn(amount: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

interface RoleContextValue {
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  profile: RoleProfile;
}

const RoleContext = React.createContext<RoleContextValue | null>(null);
const STORAGE_KEY = "mycelium-despacho-role";

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = React.useState<DemoRole>("abogada");

  React.useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "abogada" || saved === "psicologo" || saved === "cliente_pablo") {
      setRoleState(saved);
    }
  }, []);

  const setRole = React.useCallback((next: DemoRole) => {
    setRoleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = React.useMemo(
    () => ({ role, setRole, profile: ROLE_PROFILES[role] }),
    [role, setRole],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useDemoRole(): RoleContextValue {
  const ctx = React.useContext(RoleContext);
  if (!ctx) throw new Error("useDemoRole must be used inside RoleProvider");
  return ctx;
}