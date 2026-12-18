// Cálculo de pedido en centavos. Se ejecuta en el servidor: el navegador solo muestra lo que esto devuelve.
// Reglas de prueba del PDF (págs. 12 y 21). No publicar sin aprobación.

import { varianteDeSku } from "./catalogo.ts";

export const ENVIO_ESTANDAR = 14900; // $149 por pedido en zona elegible
export const UMBRAL_ENVIO_INCLUIDO = 139900; // envío incluido desde $1,399 antes de cupones de pedido
export const ALTERNATIVA_UNA_PLAYERA = 94900; // experimento privado: $949 con envío incluido

export interface LineaPedido {
  sku: string;
  cantidad: number;
}

export interface Cupon {
  codigo: string;
  porcentaje: number; // 10 = 10 %
  inicio: string; // ISO con zona America/Mexico_City
  fin: string;
  soloPrueba: boolean;
}

// Cupones de PRUEBA. Toda promoción está apagada en producción hasta aprobar su costo.
export const CUPONES_PRUEBA: Cupon[] = [
  { codigo: "PRUEBA10", porcentaje: 10, inicio: "2026-01-01T00:00:00-06:00", fin: "2027-12-31T23:59:59-06:00", soloPrueba: true },
  { codigo: "VENCIDO10", porcentaje: 10, inicio: "2025-01-01T00:00:00-06:00", fin: "2025-12-31T23:59:59-06:00", soloPrueba: true },
];

// Cobertura de PRUEBA por código postal. La real se verifica con la paquetería.
// Prefijos marcados como zona extendida: requieren cotización y no permiten pagar.
const PREFIJOS_EXTENDIDOS_PRUEBA = ["23", "29", "77"];

export type Cobertura = "elegible" | "extendida" | "invalido";

export function cobertura(cp: string): Cobertura {
  if (!/^\d{5}$/.test(cp)) return "invalido";
  const n = Number(cp);
  if (n < 1000) return "invalido";
  if (PREFIJOS_EXTENDIDOS_PRUEBA.includes(cp.slice(0, 2))) return "extendida";
  return "elegible";
}

export interface Opciones {
  cp?: string;
  cupon?: string;
  ahora?: Date;
  /** Alternativa experimental de $949 para una sola playera. Apagada por defecto. */
  alternativa949?: boolean;
  modo?: "prueba" | "produccion";
}

export interface Desglose {
  lineas: { sku: string; cantidad: number; unitario: number; importe: number; nombre: string; talla: string; color: string }[];
  subtotal: number;
  envio: number | null; // null = sin cotizar (falta CP o zona extendida)
  descuento: number;
  total: number;
  cobertura: Cobertura | "sin-cp";
  cuponAplicado: string | null;
  errores: string[];
  puedePagar: boolean;
  alternativa949: boolean;
}

export function calcularPedido(items: LineaPedido[], op: Opciones = {}): Desglose {
  const errores: string[] = [];
  const modo = op.modo ?? "prueba";
  const ahora = op.ahora ?? new Date();

  // Agrupar por SKU para que una doble pulsación no duplique líneas.
  const agrupado = new Map<string, number>();
  for (const it of items) {
    const cant = Math.floor(Number(it.cantidad));
    if (!Number.isFinite(cant) || cant <= 0) continue;
    agrupado.set(it.sku, (agrupado.get(it.sku) ?? 0) + cant);
  }

  const lineas: Desglose["lineas"] = [];
  for (const [s, cantidad] of agrupado) {
    const v = varianteDeSku(s);
    if (!v) {
      errores.push(`Ya no encontramos la pieza ${s}. La quitamos de tu bolsa.`);
      continue;
    }
    if (v.disponible <= 0) {
      errores.push(`${v.producto.nombre} talla ${v.talla} en ${v.color.nombre.toLowerCase()} se agotó.`);
      continue;
    }
    const cant = Math.min(cantidad, v.disponible);
    if (cant < cantidad) errores.push(`Solo quedan ${v.disponible} de ${v.producto.nombre} talla ${v.talla}.`);
    lineas.push({
      sku: s,
      cantidad: cant,
      unitario: v.producto.precio,
      importe: v.producto.precio * cant,
      nombre: `${v.producto.tipo === "playera" ? "Playera" : "Hoodie"} ${v.producto.nombre}`,
      talla: v.talla,
      color: v.color.nombre,
    });
  }

  const subtotal = lineas.reduce((a, l) => a + l.importe, 0);

  let cob: Desglose["cobertura"] = "sin-cp";
  if (op.cp) cob = cobertura(op.cp);
  if (cob === "invalido") errores.push("Escribe un código postal de 5 dígitos.");
  if (cob === "extendida") errores.push("Tu código postal está en zona extendida: necesitamos cotizar el envío antes de que puedas pagar.");

  // Alternativa experimental: exactamente una playera, envío incluido. Nunca se suman $149.
  const unaPlayera =
    lineas.length === 1 && lineas[0].cantidad === 1 && varianteDeSku(lineas[0].sku)?.producto.tipo === "playera";
  const usarAlternativa = Boolean(op.alternativa949) && unaPlayera && modo === "prueba";

  let envio: number | null = null;
  if (cob === "elegible" || cob === "sin-cp") {
    // La elegibilidad del envío se calcula sobre el precio de venta antes de cupones de pedido.
    envio = subtotal === 0 ? 0 : subtotal >= UMBRAL_ENVIO_INCLUIDO ? 0 : ENVIO_ESTANDAR;
  }

  let base = subtotal;
  if (usarAlternativa) {
    base = ALTERNATIVA_UNA_PLAYERA;
    envio = cob === "extendida" || cob === "invalido" ? null : 0;
  }

  // Cupón de pedido: solo uno, solo en prueba, con fechas.
  let descuento = 0;
  let cuponAplicado: string | null = null;
  if (op.cupon) {
    const c = CUPONES_PRUEBA.find((x) => x.codigo === op.cupon!.trim().toUpperCase());
    if (!c) errores.push("Ese cupón no existe.");
    else if (c.soloPrueba && modo !== "prueba") errores.push("Ese cupón no está activo.");
    else if (ahora < new Date(c.inicio) || ahora > new Date(c.fin)) errores.push("Ese cupón ya venció.");
    else if (usarAlternativa) errores.push("Este precio ya incluye el envío y no se combina con cupones.");
    else {
      descuento = Math.round((base * c.porcentaje) / 100);
      cuponAplicado = c.codigo;
    }
  }

  const total = base - descuento + (envio ?? 0);
  const puedePagar = lineas.length > 0 && cob === "elegible" && envio !== null;

  return { lineas, subtotal, envio, descuento, total, cobertura: cob, cuponAplicado, errores, puedePagar, alternativa949: usarAlternativa };
}
