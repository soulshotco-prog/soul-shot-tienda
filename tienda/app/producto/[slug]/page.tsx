import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NOMBRE_TIPO, PRODUCTOS, productoPorSlug } from "@/lib/catalogo";
import { Ficha } from "@/components/Ficha";

export function generateStaticParams() {
  return PRODUCTOS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ color?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { color } = await searchParams;
  const p = productoPorSlug(slug);
  if (!p) return {};
  const c = p.colores.find((x) => x.id === color) ?? p.colores[0];
  const titulo = `${NOMBRE_TIPO[p.tipo]} ${p.nombre}${p.colores.length > 1 ? `, ${c.nombre.toLowerCase()}` : ""}`;
  return {
    title: titulo,
    description: p.observacion,
    alternates: { canonical: `/producto/${p.slug}` },
    openGraph: { title: titulo, description: p.observacion, images: [`${c.fotos[0].base}-1200.webp`] },
  };
}

export default async function PaginaProducto({ params, searchParams }: Props) {
  const { slug } = await params;
  const { color } = await searchParams;
  const p = productoPorSlug(slug);
  if (!p) notFound();
  const colorInicial = p.colores.some((c) => c.id === color) ? color! : p.colores[0].id;
  // El marcado Product/Offer se agrega solo con precios y existencias confirmados.
  return <Ficha key={p.slug} producto={p} colorInicial={colorInicial} />;
}
