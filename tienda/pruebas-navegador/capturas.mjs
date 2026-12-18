import puppeteer from "puppeteer-core";
const BASE = "http://localhost:3100";
const OUT = process.argv[2];
const b = await puppeteer.launch({ executablePath: "/tmp/chromium", headless: true, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--hide-scrollbars"] });
const anchos = [[360, 780], [390, 844], [768, 1024], [1440, 900]];
const rutas = [["inicio", "/"], ["showroom", "/showroom"], ["tienda", "/tienda"], ["ficha", "/producto/legend-playera"], ["pago", "/pago"]];
for (const [w, h] of anchos) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
  for (const [n, r] of rutas) {
    await p.goto(BASE + r, { waitUntil: "networkidle0" });
    await new Promise((x) => setTimeout(x, 300));
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await p.screenshot({ path: `${OUT}/${n}-${w}.png` });
    console.log(n, w, "desborde horizontal px:", overflow);
  }
  await p.close();
}
await b.close();
