import { Link } from "@tanstack/react-router";
import { Sprout, Shield } from "lucide-react";
import { JUAN_MATTER_ID, ROLE_PROFILES, useDemoRole, type DemoRole } from "@/lib/roles";

const ROLES: DemoRole[] = ["abogada", "psicologo", "cliente_pablo"];

export function AppHeader() {
  const { role, setRole } = useDemoRole();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-foreground">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sprout className="size-4" />
            </span>
            <span className="font-editorial text-xl tracking-tight">Mycelium Despachos</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-4 text-sm" aria-label="Principal">
            <Link
              to="/onboarding"
              activeProps={{ className: "font-medium text-primary" }}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Onboarding
            </Link>
            <Link
              to="/tablero"
              activeProps={{ className: "font-medium text-primary" }}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Tablero
            </Link>
            <Link
              to="/asuntos/$id"
              params={{ id: JUAN_MATTER_ID }}
              activeProps={{ className: "font-medium text-primary" }}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Caso Juan
            </Link>
            <Link
              to="/memoria"
              activeProps={{ className: "font-medium text-primary" }}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Memoria IA
            </Link>
          </nav>
        </div>

        {/* Selector de rol global */}
        <div
          className="flex items-center gap-1 rounded-full border bg-card p-1"
          role="group"
          aria-label="Cambiar rol de visualización"
        >
          <span className="hidden items-center gap-1 pl-2 pr-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            <Shield className="size-3 text-primary" /> Ver como:
          </span>
          {ROLES.map((r) => {
            const active = role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                aria-pressed={active}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {ROLE_PROFILES[r].shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}