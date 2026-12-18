import { NextResponse } from "next/server";
import { calcularPedido } from "@/lib/precios";
import { leerItems, modoTienda, texto } from "@/lib/servidor";

// Registro en memoria de claves de idempotencia para la vista previa.
// En producción esto vive en la base de datos con una restricción única.
const vistos = new Map<string, { creado: number; respuesta: unknown }>();

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  let c: Record<string, unknown> = {};
  try {
    c = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const clave = texto(c.idempotencia, 64);
  if (!clave) return NextResponse.json({ error: "Falta la clave de idempotencia" }, { status: 400 });
  const previo = vistos.get(clave);
  if (previo) return NextResponse.json(previo.respuesta);

  const contacto = (c.contacto ?? {}) as Record<string, unknown>;
  const datos = {
    nombre: texto(contacto.nombre, 120),
    correo: texto(contacto.correo, 160),
    telefono: texto(contacto.telefono, 20).replace(/[^\d+]/g, ""),
    calle: texto(contacto.calle, 160),
    colonia: texto(contacto.colonia, 120),
    ciudad: texto(contacto.ciudad, 120),
    estado: texto(contacto.estado, 60),
    cp: texto(contacto.cp, 5),
  };
  const errores: Record<string, string> = {};
  if (datos.nombre.length < 2) errores.nombre = "Escribe tu nombre como aparecerá en la guía.";
  if (!CORREO.test(datos.correo)) errores.correo = "Revisa tu correo: ahí te avisamos del pago y del envío.";
  if (datos.telefono.replace(/\D/g, "").length < 10) errores.telefono = "Escribe un teléfono de 10 dígitos para la paquetería.";
  if (datos.calle.length < 3) errores.calle = "Escribe calle y número.";
  if (datos.colonia.length < 2) errores.colonia = "Escribe tu colonia.";
  if (datos.ciudad.length < 2) errores.ciudad = "Escribe tu ciudad o alcaldía.";
  if (datos.estado.length < 2) errores.estado = "Escribe tu estado.";

  const desglose = calcularPedido(leerItems(c.items), { cp: datos.cp, cupon: texto(c.cupon, 30) || undefined, modo: modoTienda() });
  if (desglose.cobertura !== "elegible") errores.cp = desglose.errores.find((e) => e.includes("postal")) ?? "Revisa tu código postal.";
  if (desglose.lineas.length === 0) errores.general = "Tu bolsa está vacía o sus piezas se agotaron.";

  if (Object.keys(errores).length > 0) {
    return NextResponse.json({ estado: "errores", errores, desglose }, { status: 422 });
  }

  // Aquí se crearía la sesión de Stripe Checkout (modo de prueba) con los importes de `desglose`.
  // La página de éxito no confirma el pago: solo el webhook firmado lo hace.
  const respuesta = {
    estado: "pago-no-conectado",
    mensaje: "Tu pedido de prueba quedó listo, pero el pago con Stripe aún no está conectado. No se cobró nada.",
    desglose,
  };
  vistos.set(clave, { creado: Date.now(), respuesta });
  if (vistos.size > 500) {
    const viejo = [...vistos.entries()].sort((a, b) => a[1].creado - b[1].creado)[0];
    vistos.delete(viejo[0]);
  }
  return NextResponse.json(respuesta);
}
