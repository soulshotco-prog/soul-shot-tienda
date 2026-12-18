// Utilidades solo de servidor.
export function modoTienda(): "prueba" | "produccion" {
  return process.env.TIENDA_MODO === "produccion" ? "produccion" : "prueba";
}

export function leerItems(x: unknown): { sku: string; cantidad: number }[] {
  if (!Array.isArray(x)) return [];
  return x
    .slice(0, 50)
    .filter((i): i is { sku: string; cantidad: number } => typeof i?.sku === "string" && i.sku.length < 40)
    .map((i) => ({ sku: i.sku, cantidad: Number(i.cantidad) }));
}

export function texto(x: unknown, max = 200): string {
  return typeof x === "string" ? x.trim().slice(0, max) : "";
}
