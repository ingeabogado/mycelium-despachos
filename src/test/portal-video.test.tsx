import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PortalVideoDialog } from "@/components/PortalVideoDialog";

afterEach(cleanup);

describe("Reproducción del recorrido", () => {
  it("retira el reproductor al cerrar y permite abrirlo otra vez", () => {
    render(<PortalVideoDialog videoSrc="/recorrido.mp4" posterSrc="/recorrido.png" />);
    expect(document.querySelector("video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ver recorrido del portal" }));
    expect(document.querySelector("video")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar video" }));
    expect(document.querySelector("video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ver recorrido del portal" }));
    expect(document.querySelector("video")).not.toBeNull();
  });

  it("permite volver a cargar el video después de un error", () => {
    render(<PortalVideoDialog videoSrc="/recorrido.mp4" posterSrc="/recorrido.png" />);
    fireEvent.click(screen.getByRole("button", { name: "Ver recorrido del portal" }));
    const video = document.querySelector("video");
    if (!video) throw new Error("No se montó el reproductor");
    fireEvent.error(video);
    expect(document.querySelector("video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(document.querySelector("video")).not.toBeNull();
  });
});