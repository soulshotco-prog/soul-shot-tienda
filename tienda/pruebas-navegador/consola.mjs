import puppeteer from "puppeteer-core";
const b = await puppeteer.launch({ executablePath: "/tmp/chromium", headless: true, args: ["--no-sandbox"] });
const p = await b.newPage();
p.on("console", (m) => console.log("consola:", m.type(), m.text().slice(0, 500)));
p.on("pageerror", (e) => console.log("error:", e.message.slice(0, 800)));
await p.goto("http://localhost:3100" + (process.argv[2] ?? "/showroom"), { waitUntil: "networkidle0" });
await new Promise((x) => setTimeout(x, 1000));
await b.close();
