import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTOS } from "@/lib/catalogo";
import { Tarjeta } from "@/components/Tarjeta";
import { Filtros } from "@/components/Filtros";

const CATEGORIAS: Record<string, { titulo: string; filtro: (p: (typeof PRODUCTOS)[number]) => boolean }> = {
  playeras: { titulo: "Playeras", filtro: (p) => p.tipo === "playera" },
  hoodies: { titulo: "Hoodies", filtro: (p) => p.tipo === "hoodie" },
  nuevos: { titulo: "Nuevos drops", filtro: (p) => p.coleccion === "El giro" },
};

export function generateStaticParams() {
  return Object.keys(CATEGORIAS).map((categoria) => ({ categoria }));
}

export async function generateMetadata({ params }: { params: Promise<{ categoria: string }> }): Promise<Metadata> {
  const { categoria } = await params;
  return { title: CATEGORIAS[categoria]?.titulo ?? "Tienda" };
}

export default async function Categoria({ params }: { params: Promise<{ categoria: string }> }) {
  const { categoria } = await params;
  const c = CATEGORIAS[categoria];
  if (!c) notFound();
  const lista = PRODUCTOS.filter(c.filtro);
  return (
    <section className="seccion">
      <div className="seccion-cabeza">
        <h1 className="titulo-producto" style={{ fontSize: "clamp(32px,4vw,48px)" }}>
          {c.titulo}
        </h1>
      </div>
      <Filtros actual={`/tienda/${categoria}`} />
      <ul className="rejilla">
        {lista.map((p, i) => (
          <Tarjeta key={p.slug} producto={p} prioridad={i < 4} />
        ))}
      </ul>
    </section>
  );
}
