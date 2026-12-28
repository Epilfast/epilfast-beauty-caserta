import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

delete globalThis.EPILFAST_SERVICES;
await import(`${pathToFileURL(join(root, "assets", "services.js")).href}?qa=${Date.now()}`);

const services = globalThis.EPILFAST_SERVICES;
if (!Array.isArray(services) || services.length !== 114) {
  throw new Error(`Catalogo inatteso: ${Array.isArray(services) ? services.length : "non caricato"} servizi`);
}

const ids = new Set(services.map(service => service.bewellyId));
if (ids.size !== services.length) throw new Error("ID Bewelly duplicati");
if (!services.some(service => service.name === "Epilazione laser Total Body")) {
  throw new Error("Servizi laser estesi non presenti");
}

const bookingScript = await readFile(join(root, "assets", "site.js"), "utf8");
for (const expected of [
  'bookingUrl: "https://www.bewelly.it/epilfast-beauty-caserta-4290#services-panel"',
  'serviceBookingLinkAttributes(item)',
  'navigator.clipboard.writeText(treatment)',
  '<span data-booking-label>Prenota</span>',
]) {
  if (!bookingScript.includes(expected)) throw new Error(`Flusso Bewelly incompleto: manca ${expected}`);
}

const pages = ["index.html", "chi-siamo.html", "contatti.html", "listino.html", "legal.html", "promo.html", "shop.html", "vip.html"];
for (const page of pages) {
  const html = await readFile(join(root, page), "utf8");
  const servicesIndex = html.indexOf("assets/services.js?v=");
  const packagesIndex = html.indexOf("assets/packages.js?v=");
  const siteIndex = html.indexOf("assets/site.js?v=");
  if (servicesIndex < 0 || packagesIndex < 0 || siteIndex < 0 || Math.max(servicesIndex, packagesIndex) > siteIndex) {
    throw new Error(`${page}: catalogo mancante o caricato dopo site.js`);
  }
}

const laserPrices = 'id="laser-combinations"';
const [homepage, promoPage] = await Promise.all(
  ["index.html", "promo.html"].map(page => readFile(join(root, page), "utf8")),
);
if (!promoPage.includes(laserPrices) || homepage.includes(laserPrices)) {
  throw new Error("Il listino promozionale appartiene alla pagina promo, fuori dalla homepage");
}
for (const category of ["Viso", "Corpo", "Laser", "Cera", "Massaggio"]) {
  if (!homepage.includes(`href="listino.html?categoria=${category}"`)) {
    throw new Error(`La scheda ${category} deve aprire una categoria esistente`);
  }
}
await import(pathToFileURL(join(root, "assets", "packages.js")).href);
const packages = globalThis.EPILFAST_PACKAGES;
if (packages.length !== 41 || packages.filter(item => item.category === "Buoni e prepagate").length !== 4) {
  throw new Error("Il catalogo commerciale deve contenere 37 percorsi e 4 prepagate");
}

console.log(`QA statico superato: ${services.length} servizi, ${ids.size} ID univoci, ${pages.length} pagine versionate`);
