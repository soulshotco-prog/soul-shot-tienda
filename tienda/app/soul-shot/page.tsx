import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Soul Shot" };

export default function SoulShot() {
  return (
    <article className="editorial">
      <h1>Lo que llevas dentro también se viste.</h1>
      <p>Soul Shot Clothing Co. hace playeras y hoodies con gráficos propios e impresión DTF. Por ahora enviamos solo dentro de México.</p>
      <p>Cada pieza tiene un frente reservado y una espalda que cuenta algo más. Esa es la idea de El giro, el primer drop.</p>
      <p>
        <Link className="enlace" href="/showroom">
          Ver el desfile
        </Link>
      </p>
    </article>
  );
}
