/* Lagrer appen på enheten, så den virker uten nett. Den åpnes alltid fra lageret.
   Er det nett, ser den etter en ny versjon i bakgrunnen og sier fra til appen, som laster seg på nytt fra startsiden.
   Nye filer appen trenger, må inn i FILER. */
const LAGER = "baesj-1";
const FILER = ["./", "stil.css", "js/baner.js", "js/verden.js", "js/tegn.js", "js/lyd.js", "js/spill.js", "js/tur.js", "js/bil.js", "js/klosser.js", "js/modeller.js", "js/tegn3d.js", "js/apen.js", "js/app.js", "bilder/kart.js", "bilder/start.webp", "bilder/start_bil.webp", "bilder/helt.webp", "bilder/ting.webp", "bilder/bil.webp", "bilder/vei.webp", "bilder/skog_kant.webp", "bilder/by_kant.webp", "bilder/by_naer.webp", "bilder/fjell_kant.webp", "bilder/fjell_fjern.webp", "bilder/fjell_naer.webp", "bilder/jord_fjern.webp", "bilder/jord_naer.webp", "bilder/jord_vann.webp", "bilder/skog_fjern.webp", "bilder/skog_naer.webp", "bilder/skog_bunn.webp", "bilder/orken_fjern.webp", "bilder/orken_naer.webp", "bilder/orken_bunn.webp", "bilder/gaard_fjern.webp", "bilder/gaard_naer.webp", "bilder/gaard_bunn.webp", "bilder/hav_fjern.webp", "bilder/hav_naer.webp", "bilder/luft_fjern.webp", "bilder/luft_naer.webp", "bilder/luft_bunn.webp", "bilder/natt_fjern.webp", "bilder/natt_naer.webp", "bilder/natt_bunn.webp", "lyder/sang.wav", "lyder/baesj.wav", "lyder/do.wav", "lyder/slutt.wav", "lyder/promp_kort1.wav", "lyder/promp_kort2.wav", "lyder/promp_kort3.wav", "lyder/promp_mellom1.wav", "lyder/promp_mellom2.wav", "lyder/promp_lang.wav", "manifest.webmanifest", "ikoner/ikon-180.png", "ikoner/ikon-192.png", "ikoner/ikon-512.png"];

/* Alle filene byttes samlet, ellers kunne gamle og nye blitt blandet */
async function hentAlt() {
  const svar = await Promise.all(FILER.map(f => fetch(new Request(f, { cache: "no-cache" }))));
  if (svar.some(s => !s.ok || s.redirected)) throw new Error("Fikk ikke hentet alle filene");
  const lager = await caches.open(LAGER), merke = s => s && (s.headers.get("etag") || s.headers.get("last-modified"));
  const ny = (await Promise.all(FILER.map(async (f, i) => merke(await lager.match(f)) !== merke(svar[i])))).some(Boolean);
  if (ny) await Promise.all(FILER.map(async (f, i) => {
    const h = new Headers({ "cache-control": "no-cache" });      // ellers kan nettleseren bruke en gammel fil fra sitt eget minne
    for (const k of ["content-type", "etag", "last-modified"]) if (svar[i].headers.has(k)) h.set(k, svar[i].headers.get(k));
    await lager.put(f, new Response(await svar[i].blob(), { headers: h }));
  }));
  return ny;
}
async function seEtterNy() { if (await hentAlt()) for (const c of await self.clients.matchAll()) c.postMessage("ny versjon"); }

/* «se» kommer når appen hentes fram igjen, «hent» fra knappen i voksenhjørnet */
self.addEventListener("message", e => {
  if (e.data === "se") e.waitUntil(seEtterNy().catch(() => { }));
  if (e.data === "hent") e.waitUntil(hentAlt().then(ny => e.source.postMessage(ny ? "hentet ny" : "har siste"), () => e.source.postMessage("fikk ikke hentet")));
});

self.addEventListener("install", e => e.waitUntil(hentAlt().then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("baesj-") && n !== LAGER) await caches.delete(n);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), rot = new URL("./", self.registration.scope);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const forside = e.request.mode === "navigate" && [rot.pathname, rot.pathname + "index.html"].includes(url.pathname);
  const nokkel = forside ? rot.href : url.origin + url.pathname;
  if (!forside && !FILER.some(f => new URL(f, rot).href === nokkel)) return;
  e.respondWith(caches.open(LAGER).then(l => l.match(nokkel)).then(l => l || fetch(e.request)));
  if (forside) e.waitUntil(new Promise(ok => setTimeout(ok, 1500)).then(seEtterNy).catch(() => { }));      // venter til siden er ferdig lastet
});
