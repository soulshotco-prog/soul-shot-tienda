import type { Metadata } from "next";
import { PRODUCTOS } from "@/lib/catalogo";
import type { Linea } from "@/lib/catalogo";
import { Tarjeta } from "@/components/Tarjeta";

export const metadata: Metadata = { title: "Colecciones" };

const LINEAS: Linea[] = ["Signature", "Rebel", "Spirit", "Legacy", "Geek"];

export default function Colecciones() {
  return (
    <section className="seccion">
      <h1 className="titulo-producto" style={{ fontSize: "clamp(32px,4vw,48px)", marginBottom: 32 }}>
        Colecciones
      </h1>
      {LINEAS.map((l) => {
        const lista = PRODUCTOS.filter((p) => p.linea === l);
        if (lista.length === 0) return null; // ocultar secciones sin contenido
        return (
          <section key={l} aria-labelledby={`linea-${l}`} style={{ marginBottom: 56 }}>
            <h2 id={`linea-${l}`} style={{ fontSize: 22, fontWeight: 500, margin: "0 0 16px" }}>
              {l}
            </h2>
            <ul className="rejilla">
              {lista.map((p) => (
                <Tarjeta key={p.slug} producto={p} />
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
