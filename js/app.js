/* ============================================================
   Startsiden, banevalget, voksenhjørnet og oppdatering
   ============================================================ */

const VERSJON = 10;      // økes med én i hver commit, og vises i «For voksne»

const T = { klart: {}, stille: false }; try { Object.assign(T, JSON.parse(localStorage.getItem("baesjespillet") || "{}")); } catch { }
if (Array.isArray(T.klart)) T.klart = Object.fromEntries(["jord1", "hav1", "jord2", "hav2"].map((id, i) => [id, T.klart[i]]).filter(([, a]) => a != null)); if (!T.klart || typeof T.klart !== "object") T.klart = {};      // versjon 1 lagret de fire banene i en liste
if (!Array.isArray(T.apne)) { const forr = ["jord1", "hav1", "luft1", "jord2", "hav2", "luft2", "jord3", "hav3", "natt"]; T.apne = forr.filter((_, i) => i && T.klart[forr[i - 1]] != null); }      // baner som var låst opp før skogen, ørkenen og bondegården kom til, blir ikke stengt igjen
const lagre = () => { try { localStorage.setItem("baesjespillet", JSON.stringify(T)); } catch { } };
const vis = side => { document.body.dataset.side = side; for (const s of document.querySelectorAll(".side")) s.inert = s.id !== side; };

/* ---------- Tegninger på knappene ---------- */
const MAIS = '<path d="M50 10c22 0 32 16 30 36-2 24-16 44-30 44S22 70 20 46C18 26 28 10 50 10z" fill="#ffc928" stroke="#33251f" stroke-width="4"/><path d="M36 72c4 12 10 18 14 18s10-6 14-18c-8 6-20 6-28 0z" fill="#fff3b5"/>';
const TEGN = {
  hjem: '<path d="M50 12 14 42h8v44h56V42h8z" fill="#fffaf2"/><path d="M42 86V56h16v30z" fill="#a98bd8"/><path d="M50 50c-3-4-8-5-8-9 0-5 6-5 8-1 2-4 8-4 8 1 0 4-5 5-8 9z" fill="#a98bd8"/>',
  v: '<path d="M60 20 26 50l34 30z" fill="#fffaf2" stroke="#fffaf2" stroke-width="10" stroke-linejoin="round"/>', h: '<path d="M40 20l34 30-34 30z" fill="#fffaf2" stroke="#fffaf2" stroke-width="10" stroke-linejoin="round"/>',
  ned: '<path d="M20 40l30 34 30-34z" fill="#fffaf2" stroke="#fffaf2" stroke-width="10" stroke-linejoin="round"/>',
  hopp: '<path d="M50 10 24 40h15v18h22V40h15z" fill="#fffaf2" stroke="#fffaf2" stroke-width="7" stroke-linejoin="round"/><g fill="#e4f27a"><circle cx="34" cy="78" r="11"/><circle cx="52" cy="82" r="13"/><circle cx="68" cy="76" r="9"/></g>',
  igjen: '<path d="M76 34A32 32 0 1 0 82 56" fill="none" stroke="#fffaf2" stroke-width="11" stroke-linecap="round"/><path d="M84 14v28H56z" fill="#fffaf2" stroke="#fffaf2" stroke-width="5" stroke-linejoin="round"/>',
  lyd: '<path d="M14 38h16l22-18v60L30 62H14z" fill="#fffaf2"/><path d="M66 36q12 14 0 28M80 26q22 24 0 48" fill="none" stroke="#fffaf2" stroke-width="8" stroke-linecap="round"/>',
  stille: '<path d="M14 38h16l22-18v60L30 62H14z" fill="#fffaf2"/><path d="M66 38l24 24M90 38 66 62" fill="none" stroke="#fffaf2" stroke-width="9" stroke-linecap="round"/>',
};
const svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`;
for (const el of document.querySelectorAll("[data-tegn]")) el.innerHTML = svg(TEGN[el.dataset.tegn]);
const femMais = () => Array.from({ length: 5 }, () => `<span class="korn">${svg(MAIS)}</span>`).join("");
$("#teller").innerHTML = femMais();

/* ---------- Startsiden ---------- */
let nyVersjon = false;
function hjem() { if (nyVersjon) return location.reload(); Lyd.ti(); Spill.stopp(); Bil.stopp(); Apen.stopp(); vis("hjem"); }
function visLyd() { Lyd.settAv(T.stille); const k = $("#lydknapp"); k.innerHTML = svg(TEGN[T.stille ? "stille" : "lyd"]); k.setAttribute("aria-label", T.stille ? "Slå på lyden" : "Slå av lyden"); }
$("#lydknapp").addEventListener("click", () => { T.stille = !T.stille; lagre(); Lyd.start(); visLyd(); Lyd.promp(.3); });
$("#tilhylla").hidden = !new URLSearchParams(location.search).has("hylle");      // åpnet fra den felles startsiden
$("#dor-bane").addEventListener("click", () => { Lyd.start(); Lyd.promp(.4); kart(); });
/* Bæsjene på startsiden synger når noen trykker på dem. Klossebæsjen har litt mørkere stemme */
for (const [id, fart] of [["#syng-kloss", .86], ["#syng-leire", 1]]) $(id).addEventListener("click", e => { Lyd.start(); damp(e.currentTarget, 3); Lyd.lest?.then(() => { if (document.body.dataset.side === "hjem") Lyd.si("sang", { fart }); }); });
const damp = (d, n) => { for (let i = 0; i < n; i++) { const s = document.createElement("i"); s.className = "damp"; s.style.cssText = `--dx:${Math.random() * 160 - 50}px;--dy:${-60 - Math.random() * 150}px;--f:${i * .05}s;--st:${.7 + Math.random() * .8}`; s.addEventListener("animationend", () => s.remove()); d.append(s); } };
$("#dor-bil").addEventListener("click", e => { Lyd.start(); Lyd.tut(); damp(e.currentTarget, 4); kjor(); });
function kjor() { if (!klar) { venter = kjor; return; } vis("bilen"); Bil.start(); }
/* Døra til den åpne verdenen. Kan ikke enheten tegne i 3D, kommer det bare en promp ut */
$("#dor-verden").addEventListener("click", e => {
  Lyd.start(); Lyd.promp(.7, .75); damp(e.currentTarget, 6); setTimeout(() => { if (document.body.dataset.side === "hjem" && Apen.start()) { Lyd.ti(); vis("apen"); } }, 350);
});

/* ---------- Banevalget: runde vinduer inn til banene. En bane er stengt med en utedodør til den forrige er klart ---------- */
const DOR = '<path d="M0 0h100v100H0z" fill="#c9573f"/><path d="M20 0v100M40 0v100M60 0v100M80 0v100" stroke="#33251f" stroke-width="1.6"/><path d="M6 24h88v9H6zM6 72h88v9H6z" fill="#a94431" stroke="#33251f" stroke-width="1.6"/><path d="M50 65c-6-8-16-10-16-18 0-9 12-10 16-2 4-8 16-7 16 2 0 8-10 10-16 18z" fill="#33251f"/><circle cx="85" cy="53" r="4.5" fill="#f2bd2b" stroke="#33251f" stroke-width="1.6"/>';
const erKlart = i => T.klart[BANER[i].id] != null, apen = i => i === 0 || erKlart(i) || erKlart(i - 1) || T.apne.includes(BANER[i].id);
let klar = false, venter = null, nyApen = -1;      // venter er spillet som åpnes når bildene er hentet, og nyApen er banen som nettopp ble låst opp
function kart() {
  if (!klar) { venter = kart; return; } if (Spill.gaar && Spill.v.fase === "mal") husk(); Spill.stopp(); Lyd.ti(); const neste = BANER.findIndex((_, i) => apen(i) && !erKlart(i));
  $("#vinduer").innerHTML = BANER.map((_, i) => { const a = apen(i), dor = !a || i === nyApen; return `<button class="vindu${i === neste ? " neste" : ""}${a ? "" : " last"}${i === nyApen ? " apnes" : ""}" aria-label="Bane ${i + 1}${a ? "" : ", stengt"}"><canvas width="400" height="400"></canvas>${dor ? `<span class="dor">${svg(DOR)}</span>` : ""}<span class="merke">${erKlart(i) ? femMais() : ""}</span></button>`; }).join("");
  document.querySelectorAll(".vindu").forEach((el, i) => {
    if (!apen(i)) return el.addEventListener("click", () => { Lyd.start(); Lyd.dunk(); el.classList.remove("rister"); void el.offsetWidth; el.classList.add("rister"); });
    const c = el.querySelector("canvas").getContext("2d"), v = new Verden(BANER[i].lag()), [K, hx, hy] = BANER[i].utsnitt, s = 400 / 600; v.fase = "spill"; v.t = 1 + i; v.h.x = K + hx; v.h.y = hy; if (v.verden !== "hav") v.h.y -= 120;
    c.setTransform(s, 0, 0, s, 0, -190 * s); tegnVerden(c, v, K, { b: 600, h: 820, s });
    if (erKlart(i)) el.querySelectorAll(".korn").forEach((k, j) => k.style.setProperty("--fyll", Math.max(0, Math.min(1, T.klart[BANER[i].id] * 5 - j))));
    el.addEventListener("click", () => { Lyd.start(); Lyd.ti(); Lyd.plopp(260 + i * 40); spill(i); });
  });
  if (nyApen >= 0) { setTimeout(() => { if (document.body.dataset.side === "kart") Lyd.full(); }, 500); nyApen = -1; } vis("kart");
}
function spill(i) { vis("spill"); Spill.start(i); }

/* ---------- Banen er klart ---------- */
/* Den som har nådd do, har klart banen, også om noen trykker på hjem før det er skylt ned */
function husk() { const v = Spill.v, andel = v.maisTatt / v.maisAlle, id = BANER[Spill.nr].id, neste = Spill.nr + 1; if (neste < BANER.length && !apen(neste)) nyApen = neste; T.klart[id] = Math.max(T.klart[id] || 0, andel); lagre(); return andel; }
function ferdig() {
  Spill.stopp(); const andel = husk(); Lyd.jubel();
  $("#ferdigkorn").innerHTML = femMais(); document.querySelectorAll("#ferdigkorn .korn").forEach((k, j) => { k.style.setProperty("--fyll", Math.max(0, Math.min(1, andel * 5 - j))); k.style.setProperty("--i", j); });
  $("#ferdig").hidden = false;
  setTimeout(() => { if (!$("#ferdig").hidden) $("#videre").focus({ preventScroll: true }); }, 1200);      // venter, så den som fortsatt holder mellomrom inne, ikke hopper rett videre
}
$("#videre").addEventListener("click", () => { Lyd.ti(); Lyd.plopp(400); if (Spill.nr + 1 < BANER.length) { nyApen = -1; spill(Spill.nr + 1); } else kart(); });
$("#igjen").addEventListener("click", () => { Lyd.ti(); Lyd.plopp(300); spill(Spill.nr); });
document.querySelectorAll(".tilkart").forEach(el => el.addEventListener("click", () => { Lyd.start(); Lyd.ti(); Lyd.plopp(240); kart(); }));
document.querySelectorAll(".tilhjem").forEach(el => el.addEventListener("click", () => { Lyd.start(); Lyd.plopp(240); hjem(); }));

/* ---------- For voksne: holdes inne i to sekunder ---------- */
{
  const k = $("#voksenknapp"); let klokke; const slipp = () => { clearTimeout(klokke); k.classList.remove("holder"); }, hold = () => { slipp(); void k.offsetWidth; k.classList.add("holder"); klokke = setTimeout(() => { slipp(); apneVoksen(); }, 2000); };
  k.addEventListener("pointerdown", hold); for (const n of ["pointerup", "pointerleave", "pointercancel", "blur"]) k.addEventListener(n, slipp);
  k.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) hold(); }); k.addEventListener("keyup", slipp);
}
function apneVoksen() {
  const sw = navigator.serviceWorker?.controller; $("#versjon").textContent = `Du har versjon ${VERSJON}.`; $("#hent").hidden = !sw; $("#nullstill").textContent = "Nullstill banene"; $("#nullstillverden").textContent = "Nullstill verdenen"; Lyd.ti(); vis("voksen");
}
let sikker = 0;
$("#nullstill").addEventListener("click", e => { if (Date.now() - sikker > 4000) { sikker = Date.now(); e.target.textContent = "Trykk en gang til for å nullstille"; setTimeout(() => { if (sikker) e.target.textContent = "Nullstill banene"; }, 4000); return; } sikker = 0; T.klart = {}; T.apne = []; lagre(); e.target.textContent = "Banene er nullstilt"; });
{
  let sikker = 0; $("#nullstillverden").addEventListener("click", e => { const k = e.target; if (Date.now() - sikker > 4000) { sikker = Date.now(); k.textContent = "Trykk en gang til for å nullstille"; setTimeout(() => { if (sikker) k.textContent = "Nullstill verdenen"; }, 4000); return; } sikker = 0; Apen.nullstill(); k.textContent = "Verdenen er som ny"; });
}
$("#hent").addEventListener("click", () => { $("#hent").disabled = true; $("#versjon").textContent = "Ser etter ny versjon …"; navigator.serviceWorker.controller.postMessage("hent"); });

/* ---------- I gang ---------- */
document.addEventListener("contextmenu", e => e.preventDefault()); document.addEventListener("gesturestart", e => e.preventDefault()); document.addEventListener("dblclick", e => e.preventDefault());
document.addEventListener("visibilitychange", () => { if (document.hidden) { Spill.slipp(); Bil.slipp(); Apen.vekk(); Apen.slipp(); Lyd.ctx?.suspend(); } else { Lyd.ctx?.resume(); Spill.sist = Bil.sist = 0; } });
Lyd.hent(); visLyd(); Spill.storrelse(); Bil.storrelse(); vis("hjem"); hentArk().then(() => { klar = true; document.body.classList.add("klar"); if (document.body.dataset.side === "hjem") venter?.(); });
if ("serviceWorker" in navigator && location.protocol === "https:") {
  const sw = navigator.serviceWorker, forst = !sw.controller, ny = () => { nyVersjon = true; if (document.body.dataset.side === "hjem") location.reload(); };      // tas i bruk med en gang på startsiden, ellers når barnet går tilbake dit
  sw.register("sw.js");
  sw.addEventListener("message", e => {
    if (e.data === "ny versjon") return ny();
    $("#hent").disabled = false; if (e.data === "hentet ny") { nyVersjon = true; $("#versjon").textContent = "Ny versjon er hentet. Trykk Ferdig for å ta den i bruk."; }
    if (e.data === "har siste") $("#versjon").textContent = `Du har siste versjon, nummer ${VERSJON}.`; if (e.data === "fikk ikke hentet") $("#versjon").textContent = "Fikk ikke hentet ny versjon. Sjekk at du har nett, og prøv igjen.";
  });
  sw.addEventListener("controllerchange", () => { if (!forst) ny(); });
  /* iPaden lar appen ligge åpen i bakgrunnen, så den ser også etter ny versjon når den hentes fram, og hvert kvarter mens den er framme */
  let sist = Date.now(); const se = minst => { if (document.hidden || nyVersjon || Date.now() - sist < minst) return; sist = Date.now(); sw.controller?.postMessage("se"); sw.ready.then(r => r.update()).catch(() => { }); };
  document.addEventListener("visibilitychange", () => se(3e4)); setInterval(() => se(9e5), 6e4);
}
