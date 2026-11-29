import { describe, expect, it } from "vitest";
import { canRoleViewNote, daysSince, filterNotesForRole } from "@/lib/roles";

const SAMPLE_NOTES = [
  { id: "1", visibility: "cliente", authorSlug: "abogada" },
  { id: "2", visibility: "equipo", authorSlug: "abogada" },
  { id: "3", visibility: "equipo", authorSlug: "psicologo" },
  { id: "4", visibility: "solo_autor", authorSlug: "psicologo" },
];

describe("Reglas de confidencialidad clínica y visibilidad por rol", () => {
  it("bloquea notas clínicas solo_autor del psicólogo para la abogada", () => {
    expect(
      canRoleViewNote("abogada", { visibility: "solo_autor", authorSlug: "psicologo" }),
    ).toBe(false);
    const res = filterNotesForRole("abogada", SAMPLE_NOTES);
    expect(res.visible.map((n) => n.id)).toEqual(["1", "2", "3"]);
    expect(res.hiddenCount).toBe(1);
  });

  it("permite al psicólogo ver sus propias notas clínicas privadas además de equipo y cliente", () => {
    const res = filterNotesForRole("psicologo", SAMPLE_NOTES);
    expect(res.visible.map((n) => n.id)).toEqual(["1", "2", "3", "4"]);
    expect(res.hiddenCount).toBe(0);
  });

  it("limita al cliente pagador Pablo únicamente a notas marcadas para cliente", () => {
    const res = filterNotesForRole("cliente_pablo", SAMPLE_NOTES);
    expect(res.visible.map((n) => n.id)).toEqual(["1"]);
    expect(res.hiddenCount).toBe(3);
  });

  it("detecta clientes con más de 14 días sin contacto", () => {
    const ref = new Date("2026-11-29T16:30:00Z");
    expect(daysSince("2026-11-08T16:00:00Z", ref)).toBe(21);
    expect(daysSince("2026-11-27T17:30:00Z", ref)).toBe(1);
  });
});