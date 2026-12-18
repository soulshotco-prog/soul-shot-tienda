"use client";

import { useState } from "react";

// Herramienta privada de revisión: muestra la misma ruta a 360, 390, 768 y 1440 px.
const ANCHOS = [360, 390, 768, 1440];

export default function Revision() {
  const [ruta, setRuta] = useState("/");
  const [alto, setAlto] = useState(800);
  return (
    <section style={{ padding: 16 }}>
      <h1 style={{ fontSize: 20, fontWeight: 500 }}>Revisión por anchos</h1>
      <div style={{ display: "flex", gap: 8, margin: "8px 0 16px", flexWrap: "wrap" }}>
        {["/", "/showroom", "/tienda", "/producto/legend-playera", "/pago"].map((r) => (
          <button key={r} className="boton boton-sec" onClick={() => setRuta(r)} aria-pressed={r === ruta}>
            {r}
          </button>
        ))}
        <label>
          Alto{" "}
          <input type="number" value={alto} onChange={(e) => setAlto(Number(e.target.value))} style={{ width: 90, minHeight: 44 }} />
        </label>
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", overflowX: "auto" }}>
        {ANCHOS.map((w) => (
          <figure key={w} style={{ margin: 0, flex: "none" }}>
            <figcaption style={{ fontSize: 13 }}>{w} px</figcaption>
            <iframe title={`${ruta} a ${w} px`} src={ruta} width={w} height={alto} style={{ border: "1px solid #ccc" }} />
          </figure>
        ))}
      </div>
    </section>
  );
}
