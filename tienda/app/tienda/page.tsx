import type { Metadata } from "next";
import { PRODUCTOS } from "@/lib/catalogo";
import { Tarjeta } from "@/components/Tarjeta";
import { Filtros } from "@/components/Filtros";

export const metadata: Metadata = { title: "Tienda" };

export default function Tienda() {
  return (
    <section className="seccion">
      <div className="seccion-cabeza">
        <h1 className="titulo-producto" style={{ fontSize: "clamp(32px,4vw,48px)" }}>
          Tienda
        </h1>
      </div>
      <Filtros actual="/tienda" />
      <ul className="rejilla">
        {PRODUCTOS.map((p, i) => (
          <Tarjeta key={p.slug} producto={p} prioridad={i < 4} />
        ))}
      </ul>
    </section>
  );
}

