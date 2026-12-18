"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatoMXN } from "@/lib/catalogo";
import type { Desglose } from "@/lib/precios";
import { useBolsa } from "@/components/Bolsa";

const CAMPOS: { id: string; etiqueta: string; auto: string; tipo?: string; modo?: "numeric" | "tel" | "email" }[] = [
  { id: "nombre", etiqueta: "Nombre completo", auto: "name" },
  { id: "correo", etiqueta: "Correo", auto: "email", tipo: "email", modo: "email" },
  { id: "telefono", etiqueta: "Teléfono", auto: "tel", tipo: "tel", modo: "tel" },
  { id: "calle", etiqueta: "Calle y número", auto: "address-line1" },
  { id: "colonia", etiqueta: "Colonia", auto: "address-line2" },
  { id: "ciudad", etiqueta: "Ciudad o alcaldía", auto: "address-level2" },
  { id: "estado", etiqueta: "Estado", auto: "address-level1" },
];

export default function Pago() {
  const b = useBolsa();
  const [valores, setValores] = useState<Record<string, string>>({});
  const [cp, setCp] = useState("");
  const [cupon, setCupon] = useState("");
  const [cuponAplicar, setCuponAplicar] = useState("");
  const [desglose, setDesglose] = useState<Desglose | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<string | null>(null);
  const clave = useRef<string>("");

  useEffect(() => {
    clave.current = crypto.randomUUID();
  }, []);

  // El resumen siempre viene del servidor.
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/cotizar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: b.lineas, cp: cp.length === 5 ? cp : undefined, cupon: cuponAplicar || undefined }),
      signal: ctl.signal,
    })
      .then((r) => r.json())
      .then(setDesglose)
      .catch(() => {});
    return () => ctl.abort();
  }, [b.lineas, cp, cuponAplicar]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return; // una doble pulsación no crea un segundo pedido
    setEnviando(true);
    setErrores({});
    try {
      const r = await fetch("/api/pedido", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idempotencia: clave.current, items: b.lineas, cupon: cuponAplicar || undefined, contacto: { ...valores, cp } }),
      });
      const d = await r.json();
      if (d.estado === "errores") {
        setErrores(d.errores);
        const primero = Object.keys(d.errores)[0];
        document.getElementById(primero === "general" ? "resumen" : primero)?.focus();
      } else {
        setResultado(d.mensaje);
      }
    } catch {
      setErrores({ general: "No pudimos conectar. Tu bolsa sigue guardada; intenta de nuevo." });
    } finally {
      setEnviando(false);
    }
  }

  const errorCupon = cuponAplicar && desglose && !desglose.cuponAplicado ? desglose.errores.find((x) => x.toLowerCase().includes("cup")) : null;

  if (resultado) {
    return (
      <section className="editorial" aria-live="polite">
        <h1>Pedido de prueba listo</h1>
        <p>{resultado}</p>
        <p>Cuando conectemos Stripe en modo de prueba, este paso abrirá el pago seguro con tarjeta y, si tu dispositivo lo permite, Apple Pay o Google Pay.</p>
        <Link className="boton" href="/">
          Volver al inicio
        </Link>
      </section>
    );
  }

  return (
    <div className="pago">
      <form onSubmit={enviar} noValidate>
        <h1>Pago</h1>
        <p className="aviso" style={{ marginTop: 0 }}>
          Compra como invitado. Solo pedimos lo necesario para enviarte tu pedido.
        </p>
        {errores.general && (
          <p className="aviso aviso-error" role="alert">
            {errores.general}
          </p>
        )}
        <div className="campo">
          <label htmlFor="cp">Código postal</label>
          <input
            id="cp"
            name="cp"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={cp}
            onChange={(e) => setCp(e.target.value.replace(/\D/g, ""))}
            aria-invalid={Boolean(errores.cp) || desglose?.cobertura === "extendida"}
            aria-describedby="cp-ayuda"
          />
          <p id="cp-ayuda" className={errores.cp || desglose?.cobertura === "extendida" ? "error" : "aviso"} style={{ margin: 0 }}>
            {errores.cp ??
              (desglose?.cobertura === "extendida"
                ? "Tu código postal está en zona extendida: necesitamos cotizar el envío antes de que puedas pagar."
                : desglose?.cobertura === "elegible"
                  ? "Hay cobertura en tu zona."
                  : "Con tu código postal confirmamos la cobertura y el envío.")}
          </p>
        </div>
        {CAMPOS.map((c) => (
          <div className="campo" key={c.id}>
            <label htmlFor={c.id}>{c.etiqueta}</label>
            <input
              id={c.id}
              name={c.id}
              type={c.tipo ?? "text"}
              inputMode={c.modo}
              autoComplete={c.auto}
              value={valores[c.id] ?? ""}
              onChange={(e) => setValores((v) => ({ ...v, [c.id]: e.target.value }))}
              aria-invalid={Boolean(errores[c.id])}
              aria-describedby={errores[c.id] ? `${c.id}-error` : undefined}
            />
            {errores[c.id] && (
              <p className="error" id={`${c.id}-error`}>
                {errores[c.id]}
              </p>
            )}
          </div>
        ))}
        <div className="campo">
          <label htmlFor="cupon">Cupón (opcional)</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="cupon" value={cupon} onChange={(e) => setCupon(e.target.value)} style={{ flex: 1 }} aria-describedby="cupon-msg" />
            <button type="button" className="boton boton-sec" onClick={() => setCuponAplicar(cupon.trim())}>
              Aplicar
            </button>
          </div>
          <p id="cupon-msg" className={errorCupon ? "error" : "aviso"} style={{ margin: 0 }} aria-live="polite">
            {errorCupon ?? (desglose?.cuponAplicado ? `Cupón ${desglose.cuponAplicado} aplicado.` : "")}
          </p>
        </div>
        <button className="boton ancho" style={{ marginTop: 28 }} disabled={enviando || !desglose?.puedePagar} type="submit">
          {enviando ? "Preparando tu pedido…" : desglose?.puedePagar ? `Continuar al pago · ${formatoMXN(desglose.total)}` : "Completa tu código postal"}
        </button>
        <p className="nota-estado">Vista previa: el pago con Stripe todavía no está conectado. Al continuar no se cobra nada.</p>
      </form>

      <aside aria-labelledby="titulo-resumen">
        <div className="resumen" id="resumen" tabIndex={-1}>
          <h2 id="titulo-resumen" style={{ fontSize: 18, fontWeight: 500, margin: "0 0 16px" }}>
            Resumen
          </h2>
          {desglose?.lineas.length === 0 && <p>Tu bolsa está vacía.</p>}
          {desglose?.lineas.map((l) => (
            <p key={l.sku} style={{ display: "flex", justifyContent: "space-between", gap: 12, margin: "0 0 10px", fontSize: 15 }}>
              <span>
                {l.nombre} · {l.color} · {l.talla} × {l.cantidad}
              </span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatoMXN(l.importe)}</span>
            </p>
          ))}
          {desglose && desglose.lineas.length > 0 && (
            <dl className="totales" style={{ borderTop: "1px solid #e6e6e3", paddingTop: 12, marginTop: 12 }}>
              <dt>Prendas</dt>
              <dd>{formatoMXN(desglose.subtotal)}</dd>
              {desglose.descuento > 0 && (
                <>
                  <dt>Cupón {desglose.cuponAplicado}</dt>
                  <dd>−{formatoMXN(desglose.descuento)}</dd>
                </>
              )}
              <dt>Envío estándar</dt>
              <dd>{desglose.envio === null ? "Por cotizar" : desglose.envio === 0 ? "Incluido" : formatoMXN(desglose.envio)}</dd>
              <dt className="total">Total, IVA incluido</dt>
              <dd className="total">{formatoMXN(desglose.total)}</dd>
            </dl>
          )}
        </div>
      </aside>
    </div>
  );
}
