"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { TALLAS, formatoMXN, sku as armarSku, varianteDeSku } from "@/lib/catalogo";
import type { Talla } from "@/lib/catalogo";
import type { Desglose } from "@/lib/precios";

export interface LineaBolsa {
  sku: string;
  cantidad: number;
}

interface Retirada {
  linea: LineaBolsa;
  indice: number;
}

interface Ctx {
  lineas: LineaBolsa[];
  cantidadTotal: number;
  abierta: boolean;
  confirmacion: string | null;
  agregar: (sku: string, origen?: HTMLElement | null) => void;
  cambiarCantidad: (sku: string, cantidad: number) => void;
  cambiarVariante: (skuActual: string, nuevo: string) => string | null;
  quitar: (sku: string) => void;
  recuperar: () => void;
  retirada: Retirada | null;
  abrir: (origen?: HTMLElement | null) => void;
  cerrar: () => void;
  vaciar: () => void;
}

const BolsaCtx = createContext<Ctx | null>(null);
const CLAVE = "soulshot.bolsa.v1";

export function useBolsa(): Ctx {
  const c = useContext(BolsaCtx);
  if (!c) throw new Error("useBolsa fuera de BolsaProvider");
  return c;
}

export function BolsaProvider({ children }: { children: ReactNode }) {
  const [lineas, setLineas] = useState<LineaBolsa[]>([]);
  const [abierta, setAbierta] = useState(false);
  const [confirmacion, setConfirmacion] = useState<string | null>(null);
  const [retirada, setRetirada] = useState<Retirada | null>(null);
  const origenRef = useRef<HTMLElement | null>(null);
  const cargado = useRef(false);
  const ultimoAgregar = useRef<{ sku: string; t: number } | null>(null);

  // Conservar la bolsa al recargar.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) {
        const datos = JSON.parse(raw) as LineaBolsa[];
        setLineas(datos.filter((l) => varianteDeSku(l.sku) && l.cantidad > 0));
      }
    } catch {
      /* bolsa dañada: empezar vacía */
    }
    cargado.current = true;
  }, []);
  useEffect(() => {
    if (cargado.current) localStorage.setItem(CLAVE, JSON.stringify(lineas));
  }, [lineas]);

  const abrir = useCallback((origen?: HTMLElement | null) => {
    origenRef.current = origen ?? (document.activeElement as HTMLElement | null);
    setAbierta(true);
  }, []);

  const cerrar = useCallback(() => {
    setAbierta(false);
    setConfirmacion(null);
    const o = origenRef.current;
    requestAnimationFrame(() => o?.focus?.());
  }, []);

  const agregar = useCallback(
    (s: string, origen?: HTMLElement | null) => {
      // Evitar que una doble pulsación agregue dos veces.
      const ahora = Date.now();
      if (ultimoAgregar.current && ultimoAgregar.current.sku === s && ahora - ultimoAgregar.current.t < 800) return;
      ultimoAgregar.current = { sku: s, t: ahora };
      const v = varianteDeSku(s);
      if (!v || v.disponible <= 0) return;
      setLineas((ls) => {
        const i = ls.findIndex((l) => l.sku === s);
        if (i >= 0) {
          const copia = [...ls];
          copia[i] = { sku: s, cantidad: Math.min(copia[i].cantidad + 1, v.disponible) };
          return copia;
        }
        return [...ls, { sku: s, cantidad: 1 }];
      });
      setConfirmacion(`Agregaste ${v.producto.nombre}, ${v.color.nombre.toLowerCase()}, talla ${v.talla}.`);
      abrir(origen);
    },
    [abrir],
  );

  const cambiarCantidad = useCallback((s: string, cantidad: number) => {
    const v = varianteDeSku(s);
    if (!v) return;
    setLineas((ls) => ls.map((l) => (l.sku === s ? { sku: s, cantidad: Math.max(1, Math.min(cantidad, v.disponible)) } : l)));
  }, []);

  const cambiarVariante = useCallback((actual: string, nuevo: string): string | null => {
    const v = varianteDeSku(nuevo);
    if (!v) return "Esa combinación no existe.";
    if (v.disponible <= 0) return `La ${v.talla} se agotó en ${v.color.nombre.toLowerCase()}. Elige otra talla o cambia de color.`;
    setLineas((ls) => {
      const actualLinea = ls.find((l) => l.sku === actual);
      if (!actualLinea) return ls;
      const sinActual = ls.filter((l) => l.sku !== actual);
      const existente = sinActual.find((l) => l.sku === nuevo);
      if (existente) {
        return sinActual.map((l) => (l.sku === nuevo ? { sku: nuevo, cantidad: Math.min(l.cantidad + actualLinea.cantidad, v.disponible) } : l));
      }
      const idx = ls.findIndex((l) => l.sku === actual);
      const copia = [...ls];
      copia[idx] = { sku: nuevo, cantidad: Math.min(actualLinea.cantidad, v.disponible) };
      return copia;
    });
    return null;
  }, []);

  const quitar = useCallback((s: string) => {
    setLineas((ls) => {
      const indice = ls.findIndex((l) => l.sku === s);
      if (indice < 0) return ls;
      setRetirada({ linea: ls[indice], indice });
      return ls.filter((l) => l.sku !== s);
    });
  }, []);

  const recuperar = useCallback(() => {
    setRetirada((r) => {
      if (r) {
        setLineas((ls) => {
          if (ls.some((l) => l.sku === r.linea.sku)) return ls;
          const copia = [...ls];
          copia.splice(Math.min(r.indice, copia.length), 0, r.linea);
          return copia;
        });
      }
      return null;
    });
  }, []);

  const vaciar = useCallback(() => setLineas([]), []);

  const valor = useMemo<Ctx>(
    () => ({
      lineas,
      cantidadTotal: lineas.reduce((a, l) => a + l.cantidad, 0),
      abierta,
      confirmacion,
      agregar,
      cambiarCantidad,
      cambiarVariante,
      quitar,
      recuperar,
      retirada,
      abrir,
      cerrar,
      vaciar,
    }),
    [lineas, abierta, confirmacion, agregar, cambiarCantidad, cambiarVariante, quitar, recuperar, retirada, abrir, cerrar, vaciar],
  );

  return (
    <BolsaCtx.Provider value={valor}>
      {children}
      {abierta && <PanelBolsa />}
    </BolsaCtx.Provider>
  );
}

/** Mantiene el foco dentro de un panel modal y cierra con Escape. */
export function useAtraparFoco(ref: React.RefObject<HTMLElement | null>, alCerrar: () => void, enfocar?: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    (enfocar?.current ?? el).focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        alCerrar();
        return;
      }
      if (e.key !== "Tab" || !el) return;
      const f = el.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (f.length === 0) return;
      const primero = f[0];
      const ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    }
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = prev;
    };
  }, [ref, alCerrar, enfocar]);
}

function PanelBolsa() {
  const b = useBolsa();
  const panel = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  useAtraparFoco(panel, b.cerrar, titulo);
  const [desglose, setDesglose] = useState<Desglose | null>(null);
  const [errorLinea, setErrorLinea] = useState<Record<string, string>>({});

  useEffect(() => {
    let vivo = true;
    fetch("/api/cotizar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: b.lineas }),
    })
      .then((r) => r.json())
      .then((d: Desglose) => vivo && setDesglose(d))
      .catch(() => vivo && setDesglose(null));
    return () => {
      vivo = false;
    };
  }, [b.lineas]);

  return (
    <>
      <div className="velo" onClick={b.cerrar} aria-hidden="true" />
      <div className="panel" role="dialog" aria-modal="true" aria-labelledby="titulo-bolsa" ref={panel}>
        <div className="panel-cabeza">
          <h2 id="titulo-bolsa" tabIndex={-1} ref={titulo}>
            Tu bolsa {b.cantidadTotal > 0 && <span className="contador">({b.cantidadTotal})</span>}
          </h2>
          <button className="boton-icono" onClick={b.cerrar} aria-label="Cerrar la bolsa">
            Cerrar
          </button>
        </div>
        <div className="panel-cuerpo">
          <p className="solo-lector" role="status" aria-live="polite">
            {b.confirmacion ?? ""}
          </p>
          {b.confirmacion && <p className="aviso" style={{ marginTop: 0, marginBottom: 16, color: "#111" }}>{b.confirmacion}</p>}
          {b.retirada && (
            <div className="recuperar">
              <span>Quitaste {varianteDeSku(b.retirada.linea.sku)?.producto.nombre}.</span>
              <button className="enlace" onClick={b.recuperar}>
                Recuperar
              </button>
            </div>
          )}
          {b.lineas.length === 0 && <p>Tu bolsa está vacía.</p>}
          {b.lineas.map((l) => {
            const v = varianteDeSku(l.sku)!;
            const p = v.producto;
            return (
              <div className="linea-bolsa" key={l.sku}>
                <img src={`${v.color.fotos[0].base}-640.webp`} alt="" width={88} height={110} />
                <div>
                  <h3>
                    {p.tipo === "playera" ? "Playera" : "Hoodie"} {p.nombre}
                  </h3>
                  <p className="meta">
                    {formatoMXN(p.precio)} · SKU {l.sku}
                  </p>
                  <div className="linea-controles">
                    <label className="solo-lector" htmlFor={`talla-${l.sku}`}>
                      Talla
                    </label>
                    <select
                      id={`talla-${l.sku}`}
                      value={v.talla}
                      onChange={(e) => {
                        const err = b.cambiarVariante(l.sku, armarSku(p.diseno, v.color.id, e.target.value as Talla));
                        setErrorLinea((x) => ({ ...x, [l.sku]: err ?? "" }));
                      }}
                    >
                      {TALLAS.map((t) => (
                        <option key={t} value={t} disabled={v.color.stock[t] <= 0}>
                          {t}
                          {v.color.stock[t] <= 0 ? " (agotada)" : ""}
                        </option>
                      ))}
                    </select>
                    {p.colores.length > 1 && (
                      <>
                        <label className="solo-lector" htmlFor={`color-${l.sku}`}>
                          Color
                        </label>
                        <select
                          id={`color-${l.sku}`}
                          value={v.color.id}
                          onChange={(e) => {
                            const err = b.cambiarVariante(l.sku, armarSku(p.diseno, e.target.value, v.talla));
                            setErrorLinea((x) => ({ ...x, [l.sku]: err ?? "" }));
                          }}
                        >
                          {p.colores.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                    <div className="cantidad" role="group" aria-label={`Cantidad de ${p.nombre}`}>
                      <button onClick={() => b.cambiarCantidad(l.sku, l.cantidad - 1)} disabled={l.cantidad <= 1} aria-label="Una menos">
                        −
                      </button>
                      <output aria-live="polite">{l.cantidad}</output>
                      <button onClick={() => b.cambiarCantidad(l.sku, l.cantidad + 1)} disabled={l.cantidad >= v.disponible} aria-label="Una más">
                        +
                      </button>
                    </div>
                    <button className="enlace" onClick={() => b.quitar(l.sku)}>
                      Quitar
                    </button>
                  </div>
                  {errorLinea[l.sku] && <p className="aviso aviso-error">{errorLinea[l.sku]}</p>}
                </div>
              </div>
            );
          })}
        </div>
        {b.lineas.length > 0 && (
          <div className="panel-pie">
            <dl className="totales">
              <dt>Prendas</dt>
              <dd>{desglose ? formatoMXN(desglose.subtotal) : "…"}</dd>
              <dt>Envío estándar</dt>
              <dd>{desglose ? (desglose.envio === 0 ? "Incluido" : desglose.envio === null ? "Por cotizar" : formatoMXN(desglose.envio)) : "…"}</dd>
              <dt className="total">Total</dt>
              <dd className="total">{desglose ? formatoMXN(desglose.total) : "…"}</dd>
            </dl>
            <p className="envio-linea">El envío se confirma con tu código postal. Incluido desde $1,399.</p>
            <a className="boton ancho" href="/pago">
              Ir al pago
            </a>
          </div>
        )}
      </div>
    </>
  );
}
