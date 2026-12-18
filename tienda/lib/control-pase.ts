// Lógica temporal del desfile. Todo se deriva del tiempo del medio (currentTime o mediaTime
// del fotograma presentado), nunca de un temporizador propio: si el video se pausa o carga,
// el producto visible no avanza.

export const FPS = 24;
export const CUADROS_POR_PASE = 240; // 10.00 s
export const CUADRO_POSE_INICIO = 60; // 2.50 s
export const CUADRO_POSE_FIN = 180; // 7.50 s (exclusivo)

export interface Pase {
  diseno: string; // P01…P04
  direccion: "izq-der" | "der-izq";
}

export const DESFILE_PLAYERAS: Pase[] = [
  { diseno: "P01", direccion: "izq-der" },
  { diseno: "P02", direccion: "der-izq" },
  { diseno: "P03", direccion: "izq-der" },
  { diseno: "P04", direccion: "der-izq" },
];

export const DURACION_DESFILE = (DESFILE_PLAYERAS.length * CUADROS_POR_PASE) / FPS; // 40 s

export type Fase = "entrada" | "pose" | "salida";

export interface EstadoPase {
  indice: number;
  diseno: string;
  cuadroGlobal: number;
  cuadroEnPase: number;
  fase: Fase;
  /** Segundos dentro del pase, 0–10. */
  segundoEnPase: number;
}

/** Cuadro presentado a partir del tiempo del medio. Un épsilon evita que 2.5 caiga en el 59. */
export function cuadroDe(tiempo: number): number {
  return Math.floor(tiempo * FPS + 1e-6);
}

export function estadoEn(tiempo: number, pases: Pase[] = DESFILE_PLAYERAS): EstadoPase {
  const total = pases.length * CUADROS_POR_PASE;
  const t = Math.max(0, tiempo);
  const cuadroGlobal = ((cuadroDe(t) % total) + total) % total;
  const indice = Math.floor(cuadroGlobal / CUADROS_POR_PASE);
  const cuadroEnPase = cuadroGlobal % CUADROS_POR_PASE;
  const fase: Fase =
    cuadroEnPase < CUADRO_POSE_INICIO ? "entrada" : cuadroEnPase < CUADRO_POSE_FIN ? "pose" : "salida";
  return { indice, diseno: pases[indice].diseno, cuadroGlobal, cuadroEnPase, fase, segundoEnPase: cuadroEnPase / FPS };
}

export function inicioDePase(indice: number, pases: Pase[] = DESFILE_PLAYERAS): number {
  const n = pases.length;
  const i = ((indice % n) + n) % n;
  return (i * CUADROS_POR_PASE) / FPS;
}

/** Ventanas centrales de pose, en segundos del montaje. */
export function ventanasCentrales(pases: Pase[] = DESFILE_PLAYERAS): [number, number][] {
  return pases.map((_, i) => [inicioDePase(i, pases) + CUADRO_POSE_INICIO / FPS, inicioDePase(i, pases) + CUADRO_POSE_FIN / FPS]);
}

/**
 * Acción de compra durante el desfile. Se captura el diseño al iniciar la acción
 * para que el producto nunca cambie debajo de la mano.
 */
export interface AccionCompra {
  diseno: string;
  tiempo: number;
  reproduciaAntes: boolean;
}

export function iniciarAccion(tiempo: number, reproduciendo: boolean, pases: Pase[] = DESFILE_PLAYERAS): AccionCompra {
  return { diseno: estadoEn(tiempo, pases).diseno, tiempo, reproduciaAntes: reproduciendo };
}

/** Al cerrar el selector: volver al instante exacto y reanudar solo si se reproducía antes. */
export function cerrarAccion(a: AccionCompra): { tiempo: number; reanudar: boolean } {
  return { tiempo: a.tiempo, reanudar: a.reproduciaAntes };
}
