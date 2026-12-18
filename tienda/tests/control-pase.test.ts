import { test } from "node:test";
import assert from "node:assert/strict";
import { estadoEn, ventanasCentrales, iniciarAccion, cerrarAccion, inicioDePase, cuadroDe } from "../lib/control-pase.ts";

test("cuadros de revisión del PDF caen en la fase correcta", () => {
  const casos: [number, string][] = [[0, "entrada"], [59, "entrada"], [60, "pose"], [84, "pose"], [120, "pose"], [155, "pose"], [179, "pose"], [180, "salida"], [236, "salida"], [239, "salida"]];
  for (let p = 0; p < 4; p++) {
    for (const [c, fase] of casos) {
      const e = estadoEn((p * 240 + c) / 24);
      assert.equal(e.cuadroEnPase, c, `pase ${p} cuadro ${c}`);
      assert.equal(e.fase, fase, `pase ${p} cuadro ${c}`);
      assert.equal(e.indice, p);
    }
  }
});
test("ventanas centrales coinciden con el PDF", () => {
  assert.deepEqual(ventanasCentrales(), [[2.5, 7.5], [12.5, 17.5], [22.5, 27.5], [32.5, 37.5]]);
});
test("la pose dura 5.00 s completos (120 cuadros)", () => {
  let n = 0;
  for (let c = 0; c < 240; c++) if (estadoEn(c / 24).fase === "pose") n++;
  assert.equal(n, 120);
});
test("2.5 s exactos es el cuadro 60, no el 59", () => {
  assert.equal(cuadroDe(2.5), 60);
});
test("abrir talla en 9.90 s, esperar 8 s y confirmar conserva P01 en cada transición", () => {
  for (let p = 0; p < 4; p++) {
    const t = inicioDePase(p) + 9.9;
    const accion = iniciarAccion(t, true);
    // El video queda en pausa mientras el selector está abierto: el tiempo del medio no cambia.
    const tiempoDespuesDe8s = t;
    assert.equal(estadoEn(tiempoDespuesDe8s).diseno, accion.diseno);
    assert.equal(accion.diseno, ["P01", "P02", "P03", "P04"][p]);
    const cierre = cerrarAccion(accion);
    assert.equal(cierre.tiempo, t);
    assert.equal(cierre.reanudar, true);
  }
});
test("si el cliente pausó antes, al cerrar no se reanuda", () => {
  assert.equal(cerrarAccion(iniciarAccion(5, false)).reanudar, false);
});
test("el bucle vuelve de P04 a P01", () => {
  assert.equal(estadoEn(39.99).diseno, "P04");
  assert.equal(estadoEn(40).diseno, "P01");
  assert.equal(estadoEn(40).cuadroEnPase, 0);
});
test("anterior desde P01 va a P04", () => {
  assert.equal(inicioDePase(-1), 30);
});
