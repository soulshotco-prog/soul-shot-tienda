"use client";

import { useRef, useState } from "react";
import { NOMBRE_TIPO, TALLAS, formatoMXN, productoPorDiseno, sku } from "@/lib/catalogo";
import type { Talla } from "@/lib/catalogo";
import { useAtraparFoco, useBolsa } from "./Bolsa";

/**
 * Selector de talla accesible. El diseño queda fijo al abrir: aunque detrás cambie
 * lo que se ve, aquí se compra la prenda con la que se inició la acción.
 */
export function SelectorTalla({
  diseno,
  colorInicial,
  origen,
  alCerrar,
}: {
  diseno: string;
  colorInicial?: string;
  origen?: HTMLElement | null;
  alCerrar: (agregado: boolean) => void;
}) {
  const producto = productoPorDiseno(diseno)!;
  const b = useBolsa();
  const [colorId, setColorId] = useState(colorInicial ?? producto.colores[0].id);
  const [talla, setTalla] = useState<Talla | null>(null);
  const [aviso, setAviso] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const enviado = useRef(false);
  useAtraparFoco(panel, () => alCerrar(false), titulo);

  const color = producto.colores.find((c) => c.id === colorId)!;

  function elegirColor(id: string) {
    const nuevo = producto.colores.find((c) => c.id === id)!;
    setColorId(id);
    if (talla && nuevo.stock[talla] <= 0) {
      setAviso(`La ${talla} se agotó en ${nuevo.nombre.toLowerCase()}. Elige otra talla o cambia de color.`);
      setTalla(null);
    } else setAviso("");
  }

  function confirmar() {
    if (!talla) {
      setAviso("Elige una talla.");
      return;
    }
    if (enviado.current) return;
    // Comprobar el SKU de la variante al confirmar.
    const s = sku(producto.diseno, color.id, talla);
    if (color.stock[talla] <= 0) {
      setAviso("Esa talla se acaba de agotar. Elige otra.");
      return;
    }
    enviado.current = true;
    alCerrar(true);
    b.agregar(s, origen ?? null);
  }

  return (
    <>
      <div className="velo" onClick={() => alCerrar(false)} aria-hidden="true" />
      <div className="panel" role="dialog" aria-modal="true" aria-labelledby="titulo-selector" ref={panel}>
        <div className="panel-cabeza">
          <h2 id="titulo-selector" tabIndex={-1} ref={titulo}>
            {NOMBRE_TIPO[producto.tipo]} {producto.nombre}
          </h2>
          <button className="boton-icono" onClick={() => alCerrar(false)} aria-label="Cerrar el selector de talla">
            Cerrar
          </button>
        </div>
        <div className="panel-cuerpo">
          <img src={`${color.fotos[0].base}-640.webp`} alt={color.fotos[0].alt} width={400} height={500} style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", background: "#f4f4f2" }} />
          <p className="precio" style={{ margin: "16px 0 0" }}>
            {formatoMXN(producto.precio)}
          </p>
          {producto.colores.length > 1 && (
            <fieldset className="grupo">
              <legend>
                <span>Color</span>
                <span>{color.nombre}</span>
              </legend>
              <div className="opciones">
                {producto.colores.map((c) => (
                  <label className="opcion" key={c.id}>
                    <input type="radio" name="sel-color" value={c.id} checked={c.id === colorId} onChange={() => elegirColor(c.id)} />
                    <span>
                      <i className="muestra" style={{ background: c.muestra }} aria-hidden="true" />
                      {c.nombre}
                      {c.id === colorId && <b className="marca-sel" aria-hidden="true">✓</b>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset className="grupo">
            <legend>
              <span>Talla</span>
            </legend>
            <div className="opciones">
              {TALLAS.map((t) => (
                <label className="opcion" key={t}>
                  <input
                    type="radio"
                    name="sel-talla"
                    value={t}
                    checked={talla === t}
                    disabled={color.stock[t] <= 0}
                    onChange={() => {
                      setTalla(t);
                      setAviso("");
                    }}
                    aria-describedby={color.stock[t] <= 0 ? `agotada-sel-${t}` : undefined}
                  />
                  <span>{t}</span>
                  {color.stock[t] <= 0 && (
                    <span id={`agotada-sel-${t}`} className="solo-lector">
                      agotada en {color.nombre.toLowerCase()}
                    </span>
                  )}
                </label>
              ))}
            </div>
            <p className={`aviso ${aviso ? "aviso-error" : ""}`} role="status" aria-live="polite">
              {aviso || agotadas(color.stock, color.nombre)}
            </p>
          </fieldset>
        </div>
        <div className="panel-pie">
          <button className="boton ancho" onClick={confirmar} aria-disabled={!talla}>
            {talla ? `Agregar talla ${talla} a la bolsa` : "Elige una talla"}
          </button>
        </div>
      </div>
    </>
  );
}

export function agotadas(stock: Record<Talla, number>, color: string): string {
  const sin = TALLAS.filter((t) => stock[t] <= 0);
  if (sin.length === 0) return "";
  return `${sin.join(", ")} ${sin.length === 1 ? "se agotó" : "se agotaron"} en ${color.toLowerCase()}.`;
}
