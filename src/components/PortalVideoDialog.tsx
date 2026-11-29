import { useState } from "react";
import { PlayCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface PortalVideoDialogProps {
  videoSrc: string;
  posterSrc: string;
}

export function PortalVideoDialog({ videoSrc, posterSrc }: PortalVideoDialogProps) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        setFailed(false);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <PlayCircle aria-hidden="true" /> Ver recorrido del portal
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel="Cerrar video" className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-lg p-4 sm:p-6">
        <DialogHeader className="pr-7 text-left">
          <DialogTitle className="font-editorial text-2xl leading-tight">
            Mycelium para Despachos en acción
          </DialogTitle>
          <DialogDescription>
            Del cliente pagador al seguimiento del asunto: citas, cobros y memoria con IA.
          </DialogDescription>
        </DialogHeader>
        {open && !failed && (
          <video
            key={attempt}
            controls
            playsInline
            preload="metadata"
            poster={posterSrc}
            className="aspect-video w-full rounded-md bg-foreground object-contain"
            aria-label="Recorrido de Mycelium para abogados, psicólogos, médicos y fisioterapeutas"
            onError={() => setFailed(true)}
          >
            <source src={videoSrc} type="video/mp4" />
            Tu navegador no puede reproducir este video.
          </video>
        )}
        {failed && (
          <div role="alert" className="flex aspect-video flex-col items-center justify-center gap-3 rounded-md bg-muted p-4 text-center">
            <p className="text-sm text-muted-foreground">No se pudo cargar el video.</p>
            <Button variant="outline" onClick={() => {
              setAttempt((value) => value + 1);
              setFailed(false);
            }}>
              <RefreshCw aria-hidden="true" /> Reintentar
            </Button>
          </div>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          Demostración con datos ficticios y fuentes simuladas. No constituye asesoría legal, médica ni psicológica.
        </p>
      </DialogContent>
    </Dialog>
  );
}