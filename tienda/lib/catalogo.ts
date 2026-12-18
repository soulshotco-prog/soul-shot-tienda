// Catálogo de PRUEBA para la vista previa privada.
// Nombres, precios, colores y existencias son provisionales (PDF "El giro", pág. 05).
// Para cambiar una foto, precio, oferta o talla, edita este archivo hasta que exista el panel privado.

export type Tipo = "playera" | "hoodie";
export type Talla = "S" | "M" | "L" | "XL";
export const TALLAS: Talla[] = ["S", "M", "L", "XL"];

export type Linea = "Signature" | "Rebel" | "Spirit" | "Legacy" | "Geek";

export interface Foto {
  /** Ruta base sin sufijo de ancho; existen -640.webp y -1200.webp */
  base: string;
  ancho: number;
  alto: number;
  vista: "espalda" | "frente" | "macro";
  alt: string;
  /** Foto de referencia de campaña, no foto de producto final. */
  referencia: boolean;
}

export interface Color {
  id: string;
  nombre: string;
  muestra: string;
  /** Candidato por verificar con la muestra física. */
  porVerificar: boolean;
  fotos: Foto[];
  /** Existencias de prueba por talla. 0 = agotado. */
  stock: Record<Talla, number>;
}

export interface Producto {
  /** Identificador de diseño interno (P01–P04, H01–H04). No es el SKU. */
  diseno: string;
  slug: string;
  nombre: string;
  tipo: Tipo;
  linea: Linea;
  coleccion: string;
  /** Precio en centavos MXN, impuestos incluidos. */
  precio: number;
  observacion: string;
  /** Slug de la misma gráfica en la otra prenda, si existe. */
  mismaGrafica?: string;
  colores: Color[];
  /** Avisos internos que solo ve el propietario en la vista previa. */
  pendientes: string[];
}

const PRECIO_PLAYERA = 79900;
const PRECIO_HOODIE = 139900;

const lleno = (n: number): Record<Talla, number> => ({ S: n, M: n, L: n, XL: n });

function foto(base: string, ancho: number, alto: number, alt: string): Foto {
  return { base: `/img/productos/${base}`, ancho, alto, vista: "espalda", alt, referencia: true };
}

export const PRODUCTOS: Producto[] = [
  {
    diseno: "P01",
    slug: "legend-playera",
    nombre: "Legend",
    tipo: "playera",
    linea: "Legacy",
    coleccion: "El giro",
    precio: PRECIO_PLAYERA,
    observacion: "Dos ángeles en la espalda y la palabra Legend entre sus alas.",
    mismaGrafica: "legend-hoodie",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("p01-legend", 1086, 1448, "Espalda de la playera negra Legend: dos ángeles a los lados de la palabra Legend.")],
        stock: { S: 6, M: 4, L: 5, XL: 2 },
      },
      {
        id: "negro-deslavado",
        nombre: "Negro deslavado",
        muestra: "#2b2a28",
        porVerificar: true,
        fotos: [foto("p01-legend", 1086, 1448, "Espalda de la playera Legend en negro deslavado: dos ángeles a los lados de la palabra Legend.")],
        stock: { S: 3, M: 0, L: 4, XL: 1 },
      },
    ],
    pendientes: [
      "Corte oversize por confirmar con la muestra.",
      "Negro y negro deslavado son candidatos: falta foto propia del deslavado.",
      "Falta foto de frente y macro de la impresión.",
    ],
  },
  {
    diseno: "P02",
    slug: "colmillos-playera",
    nombre: "Colmillos",
    tipo: "playera",
    linea: "Rebel",
    coleccion: "El giro",
    precio: PRECIO_PLAYERA,
    observacion: "Una mandíbula abierta de colmillos crema que ocupa toda la espalda.",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("p02-colmillos", 1254, 1254, "Espalda de la playera negra Colmillos: una mandíbula abierta con colmillos color crema.")],
        stock: lleno(5),
      },
    ],
    pendientes: ["Falta foto de frente y macro de la impresión."],
  },
  {
    diseno: "P03",
    slug: "calavera-y-rosas-playera",
    nombre: "Calavera y rosas",
    tipo: "playera",
    linea: "Rebel",
    coleccion: "El giro",
    precio: PRECIO_PLAYERA,
    observacion: "Calavera con serpientes y rosas rojas sobre un escudo.",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("p03-calavera-rosas", 1254, 1254, "Espalda de la playera negra Calavera y rosas: calavera, dos serpientes y rosas rojas.")],
        stock: { S: 4, M: 4, L: 3, XL: 0 },
      },
    ],
    pendientes: ["Falta foto de frente y macro de la impresión."],
  },
  {
    diseno: "P04",
    slug: "gato-meditativo-playera",
    nombre: "Gato meditativo",
    tipo: "playera",
    linea: "Geek",
    coleccion: "El giro",
    precio: PRECIO_PLAYERA,
    observacion: "Un gato en flor de loto, en tinta verde y crema.",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("p04-gato-meditativo", 1254, 1254, "Espalda de la playera negra Gato meditativo: un gato sentado en flor de loto, en verde y crema.")],
        stock: lleno(4),
      },
    ],
    pendientes: ["Línea Geek: falta documentar obra propia o licencia comercial antes de vender."],
  },
  {
    diseno: "H01",
    slug: "legend-hoodie",
    nombre: "Legend",
    tipo: "hoodie",
    linea: "Legacy",
    coleccion: "El giro",
    precio: PRECIO_HOODIE,
    observacion: "La misma gráfica de los dos ángeles, en hoodie.",
    mismaGrafica: "legend-playera",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("h01-legend", 1254, 1254, "Espalda de la hoodie negra Legend: dos ángeles a los lados de la palabra Legend.")],
        stock: lleno(3),
      },
    ],
    pendientes: ["Las hoodies van en un segundo desfile, aparte."],
  },
  {
    diseno: "H02",
    slug: "firma-hoodie",
    nombre: "Firma",
    tipo: "hoodie",
    linea: "Signature",
    coleccion: "Signature",
    precio: PRECIO_HOODIE,
    observacion: "La firma Soul Shot con su estrella, en blanco sobre la espalda.",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("h02-firma", 900, 1600, "Espalda de la hoodie negra Firma: la firma Soul Shot en blanco con su estrella.")],
        stock: lleno(3),
      },
    ],
    pendientes: [],
  },
  {
    diseno: "H03",
    slug: "777-hoodie",
    nombre: "777",
    tipo: "hoodie",
    linea: "Spirit",
    coleccion: "Spirit",
    precio: PRECIO_HOODIE,
    observacion: "Tres sietes en gris envejecido y Soul Shot en katakana debajo.",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("h03-777", 1254, 1254, "Espalda de la hoodie negra 777: tres sietes grandes y texto en katakana.")],
        stock: { S: 2, M: 3, L: 0, XL: 2 },
      },
    ],
    pendientes: [],
  },
  {
    diseno: "H04",
    slug: "gotica-clara-hoodie",
    nombre: "Gótica clara",
    tipo: "hoodie",
    linea: "Legacy",
    coleccion: "El giro",
    precio: PRECIO_HOODIE,
    observacion: "Soul Shot en letra gótica gris clara a lo ancho de la espalda.",
    colores: [
      {
        id: "negro",
        nombre: "Negro",
        muestra: "#111111",
        porVerificar: true,
        fotos: [foto("h04-gotica-clara", 1254, 1254, "Espalda de la hoodie negra Gótica clara: Soul Shot en letra gótica gris claro.")],
        stock: lleno(4),
      },
    ],
    pendientes: [],
  },
];

export function productoPorSlug(slug: string): Producto | undefined {
  return PRODUCTOS.find((p) => p.slug === slug);
}

export function productoPorDiseno(diseno: string): Producto | undefined {
  return PRODUCTOS.find((p) => p.diseno === diseno);
}

/** SKU vendible: se determina al elegir color y talla. */
export function sku(diseno: string, color: string, talla: Talla): string {
  const c = color === "negro" ? "NEG" : color === "negro-deslavado" ? "NDL" : color.slice(0, 3).toUpperCase();
  return `SS-${diseno}-${c}-${talla}`;
}

export interface Variante {
  sku: string;
  producto: Producto;
  color: Color;
  talla: Talla;
  disponible: number;
}

export function varianteDeSku(s: string): Variante | undefined {
  const m = /^SS-([PH]\d{2})-([A-Z]{3})-(S|M|L|XL)$/.exec(s);
  if (!m) return undefined;
  const producto = productoPorDiseno(m[1]);
  if (!producto) return undefined;
  const color = producto.colores.find((c) => sku(producto.diseno, c.id, m[3] as Talla) === s);
  if (!color) return undefined;
  const talla = m[3] as Talla;
  return { sku: s, producto, color, talla, disponible: color.stock[talla] };
}

export function formatoMXN(centavos: number): string {
  const pesos = centavos / 100;
  const tieneCentavos = centavos % 100 !== 0;
  return (
    "$" +
    pesos.toLocaleString("es-MX", {
      minimumFractionDigits: tieneCentavos ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

export const NOMBRE_TIPO: Record<Tipo, string> = { playera: "Playera", hoodie: "Hoodie" };
