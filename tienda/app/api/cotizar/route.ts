import { NextResponse } from "next/server";
import { calcularPedido } from "@/lib/precios";
import { leerItems, modoTienda, texto } from "@/lib/servidor";

export async function POST(req: Request) {
  let cuerpo: Record<string, unknown> = {};
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const d = calcularPedido(leerItems(cuerpo.items), {
    cp: texto(cuerpo.cp, 5) || undefined,
    cupon: texto(cuerpo.cupon, 30) || undefined,
    modo: modoTienda(),
  });
  return NextResponse.json(d, { headers: { "cache-control": "no-store" } });
}
