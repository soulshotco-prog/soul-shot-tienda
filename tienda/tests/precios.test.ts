import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularPedido } from "../lib/precios.ts";
import { sku } from "../lib/catalogo.ts";

const playera = sku("P01", "negro", "L");
const playera2 = sku("P02", "negro", "M");
const hoodie = sku("H01", "negro", "M");
const cp = "06700"; // CDMX, elegible en la cobertura de prueba

test("una playera suma $948", () => {
  assert.equal(calcularPedido([{ sku: playera, cantidad: 1 }], { cp }).total, 94800);
});
test("una hoodie suma $1,399 con envío incluido", () => {
  const d = calcularPedido([{ sku: hoodie, cantidad: 1 }], { cp });
  assert.equal(d.envio, 0);
  assert.equal(d.total, 139900);
});
test("dos playeras suman $1,598", () => {
  assert.equal(calcularPedido([{ sku: playera, cantidad: 1 }, { sku: playera2, cantidad: 1 }], { cp }).total, 159800);
});
test("playera más hoodie suman $2,198", () => {
  assert.equal(calcularPedido([{ sku: playera, cantidad: 1 }, { sku: hoodie, cantidad: 1 }], { cp }).total, 219800);
});
test("cupón de 10 % sobre la hoodie deja $1,259.10 y el envío sigue incluido", () => {
  const d = calcularPedido([{ sku: hoodie, cantidad: 1 }], { cp, cupon: "prueba10", ahora: new Date("2026-12-18T12:00:00-06:00") });
  assert.equal(d.descuento, 13990);
  assert.equal(d.envio, 0);
  assert.equal(d.total, 125910);
});
test("la alternativa de $949 suma $949 y nunca otros $149", () => {
  const d = calcularPedido([{ sku: playera, cantidad: 1 }], { cp, alternativa949: true });
  assert.equal(d.total, 94900);
  assert.equal(d.envio, 0);
});
test("la alternativa se apaga si hay más de una playera", () => {
  const d = calcularPedido([{ sku: playera, cantidad: 2 }], { cp, alternativa949: true });
  assert.equal(d.alternativa949, false);
  assert.equal(d.total, 159800);
});
test("cupón vencido no descuenta", () => {
  const d = calcularPedido([{ sku: hoodie, cantidad: 1 }], { cp, cupon: "VENCIDO10", ahora: new Date("2026-12-18T12:00:00-06:00") });
  assert.equal(d.descuento, 0);
  assert.ok(d.errores.some((e) => e.includes("venció")));
});
test("fin de promoción: el cupón deja de aplicar después de su fecha", () => {
  const d = calcularPedido([{ sku: hoodie, cantidad: 1 }], { cp, cupon: "PRUEBA10", ahora: new Date("2028-01-01T00:00:00-06:00") });
  assert.equal(d.descuento, 0);
});
test("cupones de prueba no funcionan en producción", () => {
  const d = calcularPedido([{ sku: hoodie, cantidad: 1 }], { cp, cupon: "PRUEBA10", modo: "produccion" });
  assert.equal(d.descuento, 0);
});
test("zona extendida impide pagar", () => {
  const d = calcularPedido([{ sku: playera, cantidad: 1 }], { cp: "77500" });
  assert.equal(d.puedePagar, false);
  assert.equal(d.envio, null);
});
test("cambio de zona recalcula", () => {
  const a = calcularPedido([{ sku: playera, cantidad: 1 }], { cp: "77500" });
  const b = calcularPedido([{ sku: playera, cantidad: 1 }], { cp });
  assert.equal(a.puedePagar, false);
  assert.equal(b.total, 94800);
});
test("al retirar la hoodie vuelve a cobrarse envío", () => {
  const con = calcularPedido([{ sku: playera, cantidad: 1 }, { sku: hoodie, cantidad: 1 }], { cp });
  const sin = calcularPedido([{ sku: playera, cantidad: 1 }], { cp });
  assert.equal(con.envio, 0);
  assert.equal(sin.envio, 14900);
});
test("una talla agotada no entra aunque se pida por petición alterada", () => {
  const agotada = sku("P01", "negro-deslavado", "M");
  const d = calcularPedido([{ sku: agotada, cantidad: 1 }], { cp });
  assert.equal(d.lineas.length, 0);
  assert.equal(d.total, 0);
});
test("un SKU inventado se rechaza", () => {
  const d = calcularPedido([{ sku: "SS-P99-NEG-M", cantidad: 1 }], { cp });
  assert.equal(d.lineas.length, 0);
});
test("cantidades negativas o con decimales no alteran el total", () => {
  const d = calcularPedido([{ sku: playera, cantidad: -3 }, { sku: playera, cantidad: 1.7 }], { cp });
  assert.equal(d.lineas[0].cantidad, 1);
  assert.equal(d.total, 94800);
});
test("la misma pieza enviada dos veces se agrupa en una línea", () => {
  const d = calcularPedido([{ sku: playera, cantidad: 1 }, { sku: playera, cantidad: 1 }], { cp });
  assert.equal(d.lineas.length, 1);
  assert.equal(d.lineas[0].cantidad, 2);
});
