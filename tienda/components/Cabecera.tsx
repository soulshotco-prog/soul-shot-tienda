"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useAtraparFoco, useBolsa } from "./Bolsa";

const MENU = [
  { href: "/", texto: "Inicio" },
  { href: "/tienda/nuevos", texto: "Nuevos drops" },
  { href: "/tienda/playeras", texto: "Playeras" },
  { href: "/tienda/hoodies", texto: "Hoodies" },
  { href: "/colecciones", texto: "Colecciones" },
  // "Ofertas" se oculta mientras no haya ofertas aprobadas.
  { href: "/soul-shot", texto: "Soul Shot" },
];

export function Cabecera() {
  const b = useBolsa();
  const ruta = usePathname();
  const [menu, setMenu] = useState(false);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const botonBolsa = useRef<HTMLButtonElement>(null);

  const actual = (h: string) => (ruta === h || (h !== "/" && ruta.startsWith(h)) ? "page" : undefined);

  return (
    <header className="cabecera">
      <Link href="/" className="logo" aria-label="Soul Shot Clothing Co. · Inicio">
        <img src="/marca/firma-soul-shot.png" alt="" width={1327} height={641} />
      </Link>
      <nav className="nav-principal" aria-label="Principal">
        <Link className="nav-escritorio" href="/tienda" aria-current={actual("/tienda")}>
          Tienda
        </Link>
        <Link className="nav-escritorio" href="/showroom" aria-current={actual("/showroom")}>
          Showroom
        </Link>
        <button ref={botonMenu} className="boton-icono" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>
          Menú
        </button>
        <button ref={botonBolsa} className="boton-icono" onClick={() => b.abrir(botonBolsa.current)} aria-label={`Bolsa, ${b.cantidadTotal} ${b.cantidadTotal === 1 ? "pieza" : "piezas"}`}>
          Bolsa<span className="contador" aria-hidden="true">({b.cantidadTotal})</span>
        </button>
      </nav>
      {menu && (
        <Menu
          alCerrar={() => {
            setMenu(false);
            requestAnimationFrame(() => botonMenu.current?.focus());
          }}
        />
      )}
    </header>
  );
}

function Menu({ alCerrar }: { alCerrar: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  useAtraparFoco(ref, alCerrar, titulo);
  return (
    <div className="menu" role="dialog" aria-modal="true" aria-labelledby="titulo-menu" ref={ref}>
      <div className="menu-cabeza">
        <h2 id="titulo-menu" className="solo-lector" tabIndex={-1} ref={titulo}>
          Menú
        </h2>
        <Link href="/" className="logo" aria-label="Soul Shot Clothing Co. · Inicio" onClick={alCerrar}>
          <img src="/marca/firma-soul-shot.png" alt="" width={1327} height={641} style={{ height: 30, width: "auto" }} />
        </Link>
        <button className="boton-icono" onClick={alCerrar}>
          Cerrar
        </button>
      </div>
      <nav aria-label="Menú completo">
        <ul>
          {MENU.map((m) => (
            <li key={m.href}>
              <Link href={m.href} onClick={alCerrar}>
                {m.texto}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/showroom" onClick={alCerrar}>
              Showroom
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
