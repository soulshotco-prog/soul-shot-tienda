import puppeteer from "puppeteer-core";
const BASE = "http://localhost:3100";
const OUT = process.argv[2] ?? "/home/user/capturas";
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
function ok(nombre, cond, detalle = "") {
  resultados.push([cond ? "PASA" : "FALLA", nombre, detalle]);
}

const b = await puppeteer.launch({ executablePath: "/tmp/chromium", headless: true, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const errores = [];

async function nueva(w = 1440, h = 900, movil = false) {
  const p = await b.newPage();
  p.on("pageerror", (e) => errores.push(e.message));
  await p.setViewport({ width: w, height: h, isMobile: movil, hasTouch: movil });
  return p;
}

// ---------- 1. Desfile: abrir talla a 9.90 s, esperar 8 s, confirmar ----------
{
  const p = await nueva();
  await p.goto(BASE + "/showroom", { waitUntil: "networkidle0" });
  const fuente = await p.evaluate(() => document.querySelector("video")?.currentSrc ?? "");
  ok("el desfile carga un video", fuente.length > 0, fuente.split("/").pop());
  const inicial = await p.$eval(".linea-compra h2", (e) => e.textContent);
  ok("antes de iniciar, la línea de compra ya muestra un producto", inicial.includes("Legend"), inicial);
  await p.click(".inicio-desfile .boton");
  await espera(1500);
  const corre = await p.evaluate(() => !document.querySelector("video").paused && document.querySelector("video").currentTime > 0.3);
  ok("el desfile se reproduce tras la interacción", corre);

  for (const [i, nombre] of [[0, "Legend"], [1, "Colmillos"], [2, "Calavera y rosas"], [3, "Gato meditativo"]]) {
    // Llegar a 9.90 s reproduciendo y abrir la talla en ese instante.
    await p.evaluate((t) => {
      const v = document.querySelector("video");
      v.pause();
      v.currentTime = t - 0.6;
    }, i * 10 + 9.9);
    await espera(300);
    await p.evaluate(() => document.querySelector("video").play());
    await p.waitForFunction((t) => document.querySelector("video").currentTime >= t - 0.02, { polling: "raf" }, i * 10 + 9.9);
    const visible = await p.$eval(".linea-compra h2", (e) => e.textContent);
    await p.$eval(".linea-compra > .boton", (e) => e.click());
    const t = await p.evaluate(() => document.querySelector("video").currentTime);
    await espera(8000);
    const estado = await p.evaluate(() => ({ t: document.querySelector("video").currentTime, pausado: document.querySelector("video").paused, titulo: document.querySelector("#titulo-selector")?.textContent }));
    ok(`pase ${i + 1}: con el selector abierto el video sigue en pausa 8 s`, estado.pausado && Math.abs(estado.t - t) < 0.01, `abierto en t=${t.toFixed(3)}, tras 8 s t=${estado.t.toFixed(3)}`);
    ok(`pase ${i + 1}: el selector conserva ${nombre}`, estado.titulo?.includes(nombre), `${estado.titulo} (línea: ${visible})`);
    const tallas = await p.$$('input[name="sel-talla"]:not(:disabled)');
    await tallas[0].click();
    await p.click(".panel-pie .boton");
    await espera(500);
    const bolsa = await p.evaluate(() => [...document.querySelectorAll(".linea-bolsa h3")].map((e) => e.textContent));
    ok(`pase ${i + 1}: entra ${nombre} a la bolsa`, bolsa.some((x) => x.includes(nombre)), bolsa.join(" | "));
    const pausadoConBolsa = await p.evaluate(() => document.querySelector("video").paused);
    ok(`pase ${i + 1}: con la bolsa abierta el desfile sigue en pausa`, pausadoConBolsa);
    await p.keyboard.press("Escape");
    await espera(600);
    const despues = await p.evaluate(() => ({ pausado: document.querySelector("video").paused, t: document.querySelector("video").currentTime, foco: document.activeElement?.textContent }));
    const avance = (despues.t - t + 40) % 40;
    ok(`pase ${i + 1}: al cerrar la bolsa se reanuda desde el mismo instante`, !despues.pausado && avance < 1.5, `t=${despues.t.toFixed(2)}`);
    ok(`pase ${i + 1}: el foco vuelve a Elegir talla`, despues.foco?.includes("Elegir talla"), despues.foco);
  }
  // Si el cliente pausó, cerrar el selector no reanuda.
  await p.click('.transporte button[aria-label="Pausar el desfile"]');
  await espera(200);
  await p.click(".linea-compra > .boton");
  await espera(300);
  await p.keyboard.press("Escape");
  await espera(400);
  ok("si el cliente pausó, cerrar el selector respeta la pausa", await p.evaluate(() => document.querySelector("video").paused));
  // Bucle 4 → 1
  await p.evaluate(() => {
    const v = document.querySelector("video");
    v.currentTime = 39.7;
    v.play();
  });
  await espera(1200);
  const bucle = await p.$eval(".linea-compra h2", (e) => e.textContent);
  ok("el bucle vuelve del cuarto pase al primero", bucle.includes("Legend"), bucle);
  // Siguiente / Anterior
  await p.click('.transporte button[aria-label="Pase siguiente"]');
  await espera(400);
  ok("Siguiente salta al pase 2", (await p.$eval(".linea-compra h2", (e) => e.textContent)).includes("Colmillos"));
  await p.click('.transporte button[aria-label="Pase anterior"]');
  await p.click('.transporte button[aria-label="Pase anterior"]');
  await espera(400);
  ok("Anterior desde el pase 1 va al pase 4", (await p.$eval(".linea-compra h2", (e) => e.textContent)).includes("Gato"));
  // Ocultar pestaña pausa
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await espera(200);
  ok("al ocultar la pestaña se pausa", await p.evaluate(() => document.querySelector("video").paused));
  await p.close();
}

// ---------- 2. Ficha: color invalida talla, agregar, bolsa ----------
{
  const p = await nueva(390, 844, true);
  await p.evaluate(() => localStorage.clear()).catch(() => {});
  await p.goto(BASE + "/producto/legend-playera", { waitUntil: "networkidle0" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle0" });
  const preseleccion = await p.$$eval('input[name="talla"]', (xs) => xs.some((x) => x.checked));
  ok("la ficha no preselecciona talla", !preseleccion);
  await p.click('input[name="talla"][value="M"]');
  await p.click('input[name="color"][value="negro-deslavado"]');
  await espera(600);
  const aviso = await p.$eval("#grupo-talla .aviso", (e) => e.textContent);
  ok("cambiar a un color sin la M avisa y pide otra talla", aviso.includes("M se agotó"), aviso);
  ok("la URL cambia por color", p.url().includes("color=negro-deslavado"), p.url());
  const mDeshabilitada = await p.$eval('input[name="talla"][value="M"]', (e) => e.disabled);
  ok("la M agotada no se puede elegir", mDeshabilitada);
  // Barra fija al bajar
  await p.setViewport({ width: 390, height: 600, isMobile: true, hasTouch: true });
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await espera(600);
  ok("en móvil aparece la barra inferior cuando el botón sale por arriba", await p.$eval(".barra-fija", (e) => e.dataset.visible === "true"));
  const botonesFijos = await p.$$eval("button, a", (xs) => xs.filter((x) => getComputedStyle(x.closest(".barra-fija") ?? document.body).position === "fixed").length);
  ok("solo hay un botón fijo", botonesFijos <= 1, String(botonesFijos));
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await p.evaluate(() => window.scrollTo(0, 0));
  await espera(300);
  await p.click('input[name="talla"][value="L"]');
  await p.click(".comprar .boton");
  await p.click(".comprar .boton").catch(() => {}); // doble pulsación
  await espera(800);
  const cant = await p.evaluate(() => JSON.parse(localStorage.getItem("soulshot.bolsa.v1") ?? "[]"));
  ok("una doble pulsación agrega una sola pieza", cant.length === 1 && cant[0].cantidad === 1, JSON.stringify(cant));
  await p.screenshot({ path: `${OUT}/bolsa-390.png` });
  // Cantidad +, quitar, recuperar
  await p.click('.cantidad button[aria-label="Una más"]');
  await espera(300);
  ok("se puede subir la cantidad", (await p.$eval(".cantidad output", (e) => e.textContent)) === "2");
  await p.waitForFunction(() => document.querySelector(".totales .total + dd, .totales dd.total")?.textContent?.includes("1,598"), { timeout: 4000 }).then(
    () => ok("dos playeras suman $1,598 en la bolsa", true),
    async () => ok("dos playeras suman $1,598 en la bolsa", false, await p.$eval(".totales", (e) => e.textContent)),
  );
  const quitar = await p.$$(".linea-controles .enlace");
  await quitar[0].click();
  await espera(300);
  ok("quitar deja la bolsa vacía", (await p.$$(".linea-bolsa")).length === 0);
  await p.click(".recuperar .enlace");
  await espera(300);
  ok("recuperar devuelve la pieza", (await p.$$(".linea-bolsa")).length === 1);
  await p.keyboard.press("Escape");
  await p.reload({ waitUntil: "networkidle0" });
  ok("la bolsa se conserva al recargar", (await p.$eval(".cabecera .contador", (e) => e.textContent)) === "(2)");
  await p.close();
}

// ---------- 3. Pago ----------
{
  const p = await nueva(390, 844, true);
  await p.goto(BASE + "/producto/legend-hoodie", { waitUntil: "networkidle0" });
  await p.evaluate(() => localStorage.setItem("soulshot.bolsa.v1", JSON.stringify([{ sku: "SS-H01-NEG-M", cantidad: 1 }])));
  await p.goto(BASE + "/pago", { waitUntil: "networkidle0" });
  await p.type("#cp", "77500");
  await espera(700);
  ok("zona extendida bloquea el pago", await p.$eval('button[type="submit"]', (e) => e.disabled));
  await p.$eval("#cp", (e) => (e.value = ""));
  await p.click("#cp", { clickCount: 3 });
  await p.keyboard.press("Backspace");
  for (let i = 0; i < 5; i++) await p.keyboard.press("Backspace");
  await p.type("#cp", "06700");
  await espera(700);
  await p.type("#cupon", "PRUEBA10");
  await p.click("#cupon + button");
  await espera(700);
  const total = await p.$eval(".resumen", (e) => e.textContent);
  ok("cupón de 10 % sobre la hoodie deja $1,259.10", total.includes("1,259.10"), total.slice(0, 200));
  await p.click('button[type="submit"]');
  await espera(800);
  const err = await p.$$eval(".campo .error", (xs) => xs.map((x) => x.textContent));
  ok("los errores aparecen junto a cada campo", err.length >= 5, err.length + " errores");
  await p.screenshot({ path: `${OUT}/pago-errores-390.png` });
  const datos = { nombre: "Ana Prueba", correo: "ana@example.com", telefono: "5512345678", calle: "Calle Uno 12", colonia: "Roma Norte", ciudad: "Cuauhtémoc", estado: "Ciudad de México" };
  for (const [k, v] of Object.entries(datos)) await p.type("#" + k, v);
  await p.click('button[type="submit"]');
  await espera(1000);
  const fin = await p.$eval("main", (e) => e.textContent);
  ok("el pago de prueba termina sin cobrar y lo dice", fin.includes("No se cobró nada"), fin.slice(0, 120));
  await p.close();
}

// ---------- 4. Teclado y movimiento reducido ----------
{
  const p = await nueva();
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.keyboard.press("Tab");
  ok("el primer Tab llega a Saltar al contenido", (await p.evaluate(() => document.activeElement.textContent)).includes("Saltar"));
  await p.keyboard.press("Tab");
  await p.keyboard.press("Tab");
  const logo = await p.evaluate(() => document.activeElement.getAttribute("aria-label"));
  ok("el logo enlaza a inicio con nombre accesible", logo === "Soul Shot Clothing Co. · Inicio", logo);
  await p.goto(BASE + "/producto/colmillos-playera", { waitUntil: "networkidle0" });
  const acc = await p.$(".acordeon button");
  await acc.focus();
  await p.keyboard.press("Enter");
  ok("el acordeón abre con Enter y sincroniza aria-expanded", (await acc.evaluate((e) => e.getAttribute("aria-expanded"))) === "true");
  await p.keyboard.press(" ");
  ok("el acordeón cierra con espacio", (await acc.evaluate((e) => e.getAttribute("aria-expanded"))) === "false");
  await p.goto(BASE + "/showroom", { waitUntil: "networkidle0" });
  await espera(800);
  ok("con movimiento reducido el desfile no arranca solo", await p.evaluate(() => document.querySelector("video").paused));
  // Tamaños de controles
  const chicos = await p.$$eval("button, a.boton, .transporte a", (xs) => xs.filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); }).map((x) => x.textContent.trim()));
  ok("controles del desfile de al menos 44 × 44 px", chicos.length === 0, chicos.join(", "));
  await p.close();
}

// ---------- 5. Firma ----------
{
  const p = await nueva();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const fondo = await p.$eval(".logo", (e) => getComputedStyle(e).backgroundColor);
  ok("el enlace del logo tiene fondo blanco puro", fondo === "rgb(255, 255, 255)", fondo);
  await p.close();
}

await b.close();
for (const r of resultados) console.log(r.join(" · "));
console.log(`\n${resultados.filter((r) => r[0] === "PASA").length} de ${resultados.length} pasan`);
if (errores.length) console.log("Errores de página:", errores);
