import { Link } from "@tanstack/react-router";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            Diseñado por{" "}
            <a
              href="https://www.ingeabogado.com/"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
            >
              José Andrés Dávila Lozano
            </a>{" "}
            para{" "}
            <a
              href="https://30x.com/"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
            >
              Hackathon 30x
            </a>
          </p>
          <p className="text-xs text-muted-foreground">
            <a
              href="https://www.ingeabogado.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground/85 hover:text-primary"
            >
              ingeabogado®
            </a>{" "}
            · Ingeniería · Derecho · Tecnología · Fotografía · Contenido
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <Link to="/privacidad" className="transition-colors hover:text-foreground">
            Privacidad e implicaciones legales
          </Link>
          <a
            href="https://www.ingeabogado.com/"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            ingeabogado.com
          </a>
          <span>Licencia MIT</span>
          <span>© 2026 ingeabogado®</span>
        </div>
      </div>
    </footer>
  );
}