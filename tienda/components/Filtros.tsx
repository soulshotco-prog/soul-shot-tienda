import Link from "next/link";

export function Filtros({ actual }: { actual: string }) {
  const f = [
    ["/tienda", "Todo"],
    ["/tienda/playeras", "Playeras"],
    ["/tienda/hoodies", "Hoodies"],
    ["/tienda/nuevos", "Nuevos drops"],
  ];
  return (
    <nav className="filtros" aria-label="Filtrar">
      {f.map(([h, t]) => (
        <Link key={h} href={h} aria-current={h === actual ? "page" : undefined} scroll={false}>
          {t}
        </Link>
      ))}
    </nav>
  );
}
