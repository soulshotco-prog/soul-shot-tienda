"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NOMBRE_TIPO, TALLAS, formatoMXN, productoPorSlug, sku } from "@/lib/catalogo";
import type { Producto, Talla } from "@/lib/catalogo";
import { useBolsa } from "./Bolsa";
import { agotadas } from "./SelectorTalla";
import { Acordeon } from "./Acordeon";

export function Ficha({ producto, colorInicial }: { producto: Producto; colorInicial: string }) {
  const b = useBolsa();
  const router = useRouter();
  const ruta = usePathname();
  const [colorId, setColorId] = useState(colorInicial);
  const [fotoColor, setFotoColor] = useState(colorInicial); // conserva la foto anterior hasta decodificar la nueva
  const [talla, setTalla] = useState<Talla | null>(null);
  const [aviso, setAviso] = useState("");
  const [zoom, setZoom] = useState(false);
  const [barra, setBarra] = useState(false);
  const comprar = useRef<HTMLDivElement>(null);
  const botonPrincipal = useRef<HTMLButtonElement>(null);

  const color = producto.colores.find((c) => c.id === colorId)!;
  const colorFoto = producto.colores.find((c) => c.id === fotoColor)!;
  const foto = colorFoto.fotos[0];
  const otra = producto.mismaGrafica ? productoPorSlug(producto.mismaGrafica) : undefined;

  // Recordar la talla elegida por producto al volver.
  useEffect(() => {
    const t = sessionStorage.getItem(`talla.${producto.slug}`) as Talla | null;
    if (t && TALLAS.includes(t) && color.stock[t] > 0) setTalla(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [producto.slug]);
  useEffect(() => {
    if (talla) sessionStorage.setItem(`talla.${producto.slug}`, talla);
  }, [talla, producto.slug]);

  // Barra inferior en móvil cuando el botón principal sale por arriba.
  useEffect(() => {
    const el = botonPrincipal.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarra(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function elegirColor(id: string) {
    const nuevo = producto.colores.find((c) => c.id === id)!;
    const anterior = colorId;
    setColorId(id);
    if (talla && nuevo.stock[talla] <= 0) {
      setAviso(`La ${talla} se agotó en ${nuevo.nombre.toLowerCase()}. Elige otra talla o cambia de color.`);
      setTalla(null);
    } else setAviso("");
    // Precargar y decodificar la nueva foto antes de cambiarla.
    const img = new Image();
    img.src = `${nuevo.fotos[0].base}-1200.webp`;
    img
      .decode()
      .then(() => setFotoColor(id))
      .catch(() => {
        setColorId(anterior);
        setAviso("No pudimos cargar la foto de ese color. Dejamos el color anterior.");
      });
    // URL que se puede compartir por color, sin recargar ni mover el scroll.
    router.replace(`${ruta}?color=${id}`, { scroll: false });
  }

  function agregar(origen: HTMLElement | null) {
    if (!talla) {
      setAviso("Elige una talla.");
      document.getElementById("grupo-talla")?.scrollIntoView({ block: "center", behavior: "smooth" });
      (document.querySelector('input[name="talla"]:not(:disabled)') as HTMLInputElement | null)?.focus();
      return;
    }
    if (color.stock[talla] <= 0) {
      setAviso("Esa talla se acaba de agotar.");
      return;
    }
    b.agregar(sku(producto.diseno, color.id, talla), origen);
  }

  const etiquetaBoton = talla ? "Agregar a la bolsa" : "Elegir talla";
  const nombre = `${NOMBRE_TIPO[producto.tipo]} ${producto.nombre}`;

  return (
    <>
      <div className="ficha">
        <div>
          <div
            className={`galeria ${zoom ? "zoom" : ""}`}
            onMouseMove={(e) => {
              if (!zoom) return;
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
              e.currentTarget.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
            }}
          >
            <img
              key={foto.base + fotoColor}
              src={`${foto.base}-1200.webp`}
              srcSet={`${foto.base}-640.webp 640w, ${foto.base}-1200.webp 1200w`}
              sizes="(min-width: 900px) 55vw, 100vw"
              alt={foto.alt}
              width={foto.ancho}
              height={foto.alto}
              fetchPriority="high"
              onClick={() => zoom && setZoom(false)}
            />
            <div className="galeria-controles">
              <button onClick={() => setZoom((z) => !z)} aria-pressed={zoom}>
                {zoom ? "Quitar zoom" : "Zoom"}
              </button>
            </div>
            {foto.referencia && <p className="estado-medio">Foto de referencia · espalda</p>}
          </div>
        </div>

        <div className="ficha-datos">
          <p className="etiqueta">
            {producto.linea} · {producto.coleccion}
          </p>
          <h1>{nombre}</h1>
          <p className="precio" style={{ margin: "12px 0 0" }}>
            {formatoMXN(producto.precio)}
          </p>
          <p className="observacion">{producto.observacion}</p>

          {producto.colores.length > 1 && (
            <fieldset className="grupo">
              <legend>
                <span>Color</span>
                <span style={{ textTransform: "none", letterSpacing: 0 }}>{color.nombre}</span>
              </legend>
              <div className="opciones">
                {producto.colores.map((c) => (
                  <label className="opcion" key={c.id}>
                    <input type="radio" name="color" value={c.id} checked={c.id === colorId} onChange={() => elegirColor(c.id)} />
                    <span>
                      <i className="muestra" style={{ background: c.muestra }} aria-hidden="true" />
                      {c.nombre}
                      {c.id === colorId && (
                        <b className="marca-sel" aria-hidden="true">
                          ✓
                        </b>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="grupo" id="grupo-talla">
            <legend>
              <span>Talla</span>
              <a href="#soul-fit" style={{ textTransform: "none", letterSpacing: 0 }}>
                Guía Soul Fit
              </a>
            </legend>
            <div className="opciones">
              {TALLAS.map((t) => (
                <label className="opcion" key={t}>
                  <input
                    type="radio"
                    name="talla"
                    value={t}
                    checked={talla === t}
                    disabled={color.stock[t] <= 0}
                    onChange={() => {
                      setTalla(t);
                      setAviso("");
                    }}
                  />
                  <span>{t}</span>
                  {color.stock[t] <= 0 && <span className="solo-lector">agotada en {color.nombre.toLowerCase()}</span>}
                </label>
              ))}
            </div>
            <p className={`aviso ${aviso ? "aviso-error" : ""}`} role="status" aria-live="polite">
              {aviso || agotadas(color.stock, color.nombre)}
            </p>
          </fieldset>

          <div className="comprar" ref={comprar}>
            <button ref={botonPrincipal} className="boton ancho" onClick={(e) => agregar(e.currentTarget)}>
              {etiquetaBoton}
            </button>
            <p className="envio-linea">Envío estándar $149 en zonas con cobertura. Incluido desde $1,399.</p>
          </div>

          {otra && (
            <Link className="otra-prenda" href={`/producto/${otra.slug}`}>
              {producto.tipo === "playera" ? "¿Prefieres la hoodie? Mismo gráfico, otra caída." : "¿Prefieres la playera? Mismo gráfico, otro corte."}
            </Link>
          )}

          <div className="acordeones">
            <Acordeon titulo="Corte y composición">
              <p>{producto.tipo === "playera" ? "Playera de algodón negro" : "Hoodie de algodón negro"} con impresión DTF en la espalda. El corte, el gramaje y la composición se confirman con la muestra.</p>
            </Acordeon>
            <Acordeon titulo="Lavado">
              <p>Lávala al revés en agua fría y sécala colgada. No planches sobre la impresión.</p>
            </Acordeon>
            <Acordeon titulo="Envíos y cambios">
              <p>Enviamos a todo México donde haya cobertura. Envío estándar $149, incluido desde $1,399. La política de cambios y devoluciones se publica cuando la apruebes.</p>
            </Acordeon>
          </div>

          <section id="soul-fit" className="acordeones" style={{ borderTop: 0, marginTop: 24 }} aria-labelledby="titulo-fit">
            <h2 id="titulo-fit" style={{ fontSize: 18, fontWeight: 500, margin: "0 0 8px" }}>
              Guía Soul Fit
            </h2>
            <p style={{ fontSize: 15, margin: 0 }}>Mide de axila a axila una playera que ya te quede bien, y de la costura del hombro al dobladillo.</p>
          </section>
        </div>
      </div>

      <div className="barra-fija" data-visible={barra} aria-hidden={!barra}>
        <div>
          <strong style={{ fontWeight: 500 }}>{producto.nombre}</strong>
          <div style={{ fontSize: 14, color: "#5c5c58" }}>
            {formatoMXN(producto.precio)}
            {talla ? ` · ${talla}` : ""}
          </div>
        </div>
        <button className="boton" tabIndex={barra ? 0 : -1} onClick={(e) => (talla ? agregar(e.currentTarget) : (botonPrincipal.current?.scrollIntoView({ block: "center" }), agregar(null)))}>
          {etiquetaBoton}
        </button>
      </div>
    </>
  );
}
