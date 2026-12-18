import type { Metadata } from "next";

export const metadata: Metadata = { title: "Estado de la vista previa" };

const FILAS: [string, string, string][] = [
  ["Firma en la cabecera", "Lista", "Archivo original convertido a negro #000000 sobre blanco #FFFFFF. Las cuatro esquinas comprobadas en blanco puro."],
  ["Película de apertura", "Pendiente", "Falta generar en Higgsfield. Hoy se muestra la foto de referencia fija de Legend."],
  ["Animación 3D del modelo", "Pendiente", "Falta malla del personaje, patrón de la playera y arte de impresión limpio. No hay 3D en esta versión."],
  ["Desfile del showroom", "Provisional", "Reproductor, sincronía de compra y controles listos. El video es una pista técnica sin modelo, solo para comprobar tiempos."],
  ["Fotos de producto", "Referencia", "Fotos de campaña de la espalda, con marca de agua. Faltan frente y macro de la impresión."],
  ["Precios y existencias", "Prueba", "Playera $799, hoodie $1,399, envío $149 e incluido desde $1,399. No publicar sin aprobación."],
  ["Bolsa", "Lista", "Cambiar cantidad, talla y color, quitar y recuperar, se conserva al recargar."],
  ["Pago", "Pendiente", "Formulario de invitado y cálculo en servidor listos. Stripe en modo de prueba aún no está conectado; no se cobra nada."],
  ["Panel privado", "Pendiente", "Siguiente fase con Supabase: productos, existencias, pedidos y reembolsos."],
  ["Textos legales", "Pendiente", "Aviso de privacidad, términos y política de cambios esperan tu versión final."],
];

export default function Estado() {
  return (
    <section className="seccion" style={{ maxWidth: 960 }}>
      <h1 className="titulo-producto" style={{ fontSize: "clamp(28px,3vw,40px)", marginBottom: 24 }}>
        Estado de la vista previa
      </h1>
      <table className="tabla-estado">
        <thead>
          <tr>
            <th scope="col">Componente</th>
            <th scope="col">Estado</th>
            <th scope="col">Detalle</th>
          </tr>
        </thead>
        <tbody>
          {FILAS.map(([a, b, c]) => (
            <tr key={a}>
              <th scope="row">{a}</th>
              <td>{b}</td>
              <td>{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
