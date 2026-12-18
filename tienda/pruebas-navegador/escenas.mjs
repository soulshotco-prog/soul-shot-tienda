import puppeteer from "puppeteer-core";
const OUT = "/home/user/capturas";
const b = await puppeteer.launch({ executablePath: "/tmp/chromium", headless: true, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
for (const [w, h, m] of [[1440, 900, false], [390, 844, true], [360, 740, true]]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, isMobile: m, hasTouch: m });
  await p.goto("http://localhost:3100/", { waitUntil: "networkidle0" });
  await p.screenshot({ path: `${OUT}/e-inicio-${w}.png` });
  await p.goto("http://localhost:3100/showroom", { waitUntil: "networkidle0" });
  await p.click(".inicio-desfile .boton");
  await p.evaluate(() => { const v = document.querySelector("video"); v.currentTime = 4.5; });
  await new Promise((r) => setTimeout(r, 700));
  await p.screenshot({ path: `${OUT}/e-desfile-${w}.png` });
  await p.$eval(".linea-compra > .boton", (e) => e.click());
  await new Promise((r) => setTimeout(r, 500));
  await p.screenshot({ path: `${OUT}/e-selector-${w}.png` });
  await p.close();
}
await b.close();
