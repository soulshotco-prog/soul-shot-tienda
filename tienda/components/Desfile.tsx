"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { NOMBRE_TIPO, PRODUCTOS, formatoMXN, productoPorDiseno } from "@/lib/catalogo";
import { DESFILE_PLAYERAS, estadoEn, iniciarAccion, cerrarAccion, inicioDePase } from "@/lib/control-pase";
import type { AccionCompra, EstadoPase } from "@/lib/control-pase";
import { useBolsa } from "./Bolsa";
import { SelectorTalla } from "./SelectorTalla";

const FUENTES = {
  horizontal: { base: "/media/desfile-pista-tecnica-16x9", poster: "/media/desfile-poster-16x9.jpg" },
  vertical: { base: "/media/desfile-pista-tecnica-9x16", poster: "/media/desfile-poster-9x16.jpg" },
};

type VideoConFrame = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
  cancelVideoFrameCallback?: (id: number) => void;
};

export function Desfile() {
  const video = useRef<VideoConFrame>(null);
  const b = useBolsa();
  const [formato, setFormato] = useState<keyof typeof FUENTES | null>(null);
  const [iniciado, setIniciado] = useState(false);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [estado, setEstado] = useState<EstadoPase>(() => estadoEn(0));
  const [fallo, setFallo] = useState(false);
  const [selector, setSelector] = useState<AccionCompra | null>(null);
  const [anuncio, setAnuncio] = useState("");
  const accionPendiente = useRef<AccionCompra | null>(null);
  const pausadoPorPestana = useRef(false);
  const botonTalla = useRef<HTMLButtonElement>(null);

  // Formato propio para cada orientación; nunca un recorte a ciegas.
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px) and (orientation: portrait)");
    const elegir = () => setFormato(mq.matches ? "vertical" : "horizontal");
    elegir();
    mq.addEventListener("change", elegir);
    return () => mq.removeEventListener("change", elegir);
  }, []);

  // El producto visible sale del fotograma presentado, no de un reloj propio.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let id = 0;
    let raf = 0;
    const leer = (t: number) => {
      setEstado((prev) => {
        const e = estadoEn(t);
        return e.cuadroGlobal === prev.cuadroGlobal ? prev : e;
      });
    };
    if (v.requestVideoFrameCallback) {
      const cb = (_: number, meta: { mediaTime: number }) => {
        leer(meta.mediaTime);
        id = v.requestVideoFrameCallback!(cb);
      };
      id = v.requestVideoFrameCallback(cb);
    } else {
      const bucle = () => {
        if (!v.paused) leer(v.currentTime);
        raf = requestAnimationFrame(bucle);
      };
      raf = requestAnimationFrame(bucle);
    }
    const alSaltar = () => leer(v.currentTime);
    v.addEventListener("seeked", alSaltar);
    return () => {
      if (id && v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(id);
      cancelAnimationFrame(raf);
      v.removeEventListener("seeked", alSaltar);
    };
  }, [formato]);

  // Anunciar solo el cambio de pase, no cada fotograma.
  const indiceAnunciado = useRef(-1);
  useEffect(() => {
    if (!iniciado || estado.indice === indiceAnunciado.current) return;
    indiceAnunciado.current = estado.indice;
    const p = productoPorDiseno(estado.diseno)!;
    setAnuncio(`Pase ${estado.indice + 1} de ${DESFILE_PLAYERAS.length}: ${NOMBRE_TIPO[p.tipo]} ${p.nombre}, ${formatoMXN(p.precio)}.`);
  }, [estado, iniciado]);

  // Pausar al ocultar la pestaña.
  useEffect(() => {
    const vis = () => {
      const v = video.current;
      if (!v) return;
      if (document.hidden && !v.paused) {
        pausadoPorPestana.current = true;
        v.pause();
      } else if (!document.hidden && pausadoPorPestana.current) {
        pausadoPorPestana.current = false;
        if (!selector && !b.abierta) void v.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [selector, b.abierta]);

  // Abrir la bolsa pausa el desfile; al cerrarla se reanuda solo si se reproducía antes.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (b.abierta) {
      if (!accionPendiente.current) accionPendiente.current = iniciarAccion(v.currentTime, !v.paused);
      v.pause();
    } else if (accionPendiente.current && !selector) {
      const { tiempo, reanudar } = cerrarAccion(accionPendiente.current);
      accionPendiente.current = null;
      if (Math.abs(v.currentTime - tiempo) > 0.001) v.currentTime = tiempo;
      if (reanudar) void v.play().catch(() => {});
    }
  }, [b.abierta, selector]);

  const iniciar = useCallback(() => {
    const v = video.current;
    if (!v) return;
    setIniciado(true);
    v.muted = true;
    v.play().catch(() => setFallo(true));
  }, []);

  const alternar = () => {
    const v = video.current;
    if (!v) return;
    if (!iniciado) return iniciar();
    if (v.paused) void v.play().catch(() => setFallo(true));
    else v.pause();
  };

  const irA = (delta: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = inicioDePase(estado.indice + delta);
    if (!iniciado) setIniciado(true);
  };

  const abrirTalla = () => {
    const v = video.current;
    if (!v) return;
    // Capturar el diseño que la persona ve en la línea de compra al iniciar la acción,
    // aunque el video haya cruzado de pase entre el último fotograma pintado y el clic.
    const accion = { ...iniciarAccion(v.currentTime, !v.paused), diseno: estado.diseno };
    v.pause();
    accionPendiente.current = accion;
    setSelector(accion);
  };

  const cerrarSelector = (agregado: boolean) => {
    setSelector(null);
    if (agregado) return; // la bolsa se abre y conserva la acción pendiente
    const v = video.current;
    const a = accionPendiente.current;
    accionPendiente.current = null;
    if (v && a) {
      const { tiempo, reanudar } = cerrarAccion(a);
      if (Math.abs(v.currentTime - tiempo) > 0.001) v.currentTime = tiempo;
      if (reanudar) void v.play().catch(() => {});
    }
    requestAnimationFrame(() => botonTalla.current?.focus());
  };

  const producto = productoPorDiseno(estado.diseno)!;

  if (fallo) return <Respaldo />;

  return (
    <section className="desfile" aria-labelledby="titulo-desfile">
      <h1 id="titulo-desfile" className="solo-lector">
        Showroom: desfile de playeras
      </h1>
      <div className="escenario" data-formato={formato ?? "horizontal"}>
        {formato && (
          <video
            key={formato}
            ref={video}
            poster={FUENTES[formato].poster}
            muted
            playsInline
            loop
            preload="metadata"
            aria-label="Desfile grabado. Una persona por pase, cinco segundos en el centro."
            onPlay={() => setReproduciendo(true)}
            onPause={() => setReproduciendo(false)}
          >
            <source src={`${FUENTES[formato].base}.mp4`} type="video/mp4" />
            <source src={`${FUENTES[formato].base}.webm`} type="video/webm" onError={() => setFallo(true)} />
          </video>
        )}
        {!iniciado && (
          <div className="inicio-desfile">
            <button className="boton" onClick={iniciar}>
              Iniciar desfile
            </button>
          </div>
        )}
      </div>
      <div className="linea-compra">
        <div className="linea-compra-producto">
          <h2>
            {NOMBRE_TIPO[producto.tipo]} {producto.nombre}
          </h2>
          <p>
            {formatoMXN(producto.precio)} · pase {estado.indice + 1} de {DESFILE_PLAYERAS.length}
          </p>
        </div>
        <button ref={botonTalla} className="boton" onClick={abrirTalla} aria-label={`Elegir talla de ${NOMBRE_TIPO[producto.tipo]} ${producto.nombre}`}>
          Elegir talla
        </button>
        <div className="transporte" role="group" aria-label="Controles del desfile">
          <button onClick={() => irA(-1)} aria-label="Pase anterior">
            Anterior
          </button>
          <button onClick={alternar} aria-label={reproduciendo ? "Pausar el desfile" : "Reproducir el desfile"}>
            {reproduciendo ? "Pausa" : "Reproducir"}
          </button>
          <button onClick={() => irA(1)} aria-label="Pase siguiente">
            Siguiente
          </button>
          <Link href="/tienda/playeras">Ver todas</Link>
        </div>
      </div>
      <p className="solo-lector" aria-live="polite">
        {anuncio}
      </p>
      <p className="descripcion-accion">
        Cada persona entra, modela cinco segundos en el centro y sale antes de la siguiente. Al elegir talla el desfile se detiene en ese instante.{" "}
        <Link href="/tienda/playeras">Saltar el desfile</Link>
      </p>
      {selector && <SelectorTalla diseno={selector.diseno} origen={botonTalla.current} alCerrar={cerrarSelector} />}
    </section>
  );
}

function Respaldo() {
  const playeras = PRODUCTOS.filter((p) => p.tipo === "playera");
  return (
    <section className="seccion">
      <h1 className="titulo-producto" style={{ fontSize: 32 }}>
        Playeras
      </h1>
      <p className="aviso">El desfile no se pudo reproducir. Aquí están las mismas playeras con sus fotos.</p>
      <ul className="rejilla" style={{ marginTop: 24 }}>
        {playeras.map((p) => (
          <li className="tarjeta" key={p.slug}>
            <Link className="tarjeta-foto" href={`/producto/${p.slug}`}>
              <img src={`${p.colores[0].fotos[0].base}-640.webp`} alt={p.colores[0].fotos[0].alt} width={640} height={800} />
            </Link>
            <div className="tarjeta-info">
              <div>
                <h3>{p.nombre}</h3>
                <p>{formatoMXN(p.precio)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
