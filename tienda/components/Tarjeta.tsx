"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { NOMBRE_TIPO, formatoMXN } from "@/lib/catalogo";
import type { Producto } from "@/lib/catalogo";
import { SelectorTalla } from "./SelectorTalla";

export function Tarjeta({ producto, prioridad = false }: { producto: Producto; prioridad?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const f = producto.colores[0].fotos[0];
  const nombre = `${NOMBRE_TIPO[producto.tipo]} ${producto.nombre}`;
  return (
    <li className="tarjeta">
      <Link className="tarjeta-foto" href={`/producto/${producto.slug}`} aria-label={nombre}>
        <img
          src={`${f.base}-640.webp`}
          srcSet={`${f.base}-640.webp 640w, ${f.base}-1200.webp 1200w`}
          sizes="(min-width: 900px) 25vw, 50vw"
          alt={f.alt}
          width={640}
          height={800}
          loading={prioridad ? "eager" : "lazy"}
          decoding="async"
        />
      </Link>
      <div className="tarjeta-info">
        <div>
          <h3>
            <Link href={`/producto/${producto.slug}`} style={{ textDecoration: "none" }}>
              {nombre}
            </Link>
          </h3>
          <p>
            {formatoMXN(producto.precio)} · {producto.linea}
          </p>
        </div>
        <button ref={boton} className="agregar-rapido" onClick={() => setAbierto(true)} aria-label={`Agregar rápido ${nombre}`}>
          Agregar
        </button>
      </div>
      {abierto && (
        <SelectorTalla
          diseno={producto.diseno}
          origen={boton.current}
          alCerrar={(agregado) => {
            setAbierto(false);
            if (!agregado) requestAnimationFrame(() => boton.current?.focus());
          }}
        />
      )}
    </li>
  );
}
