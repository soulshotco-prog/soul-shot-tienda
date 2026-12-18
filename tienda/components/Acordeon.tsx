"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";

// Patrón de acordeón WAI-ARIA: botón real, aria-expanded sincronizado, Enter y espacio nativos.
export function Acordeon({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  const id = useId();
  return (
    <div className="acordeon">
      <h3>
        <button aria-expanded={abierto} aria-controls={`${id}-panel`} id={`${id}-boton`} onClick={() => setAbierto((a) => !a)}>
          {titulo}
          <span className="signo" aria-hidden="true">
            +
          </span>
        </button>
      </h3>
      <div className="acordeon-panel" id={`${id}-panel`} role="region" aria-labelledby={`${id}-boton`} data-abierto={abierto} hidden={false}>
        <div inert={!abierto ? true : undefined}>{children}</div>
      </div>
    </div>
  );
}
