/* Laadscherm: telt mee met wat er echt geladen is (letters, beelden) en geeft dat door aan de tekening van de zaak.
   Alleen bij het openen van de startpagina, nooit bij "minder beweging". De <head> haalt het na 6,5 seconden hoe dan ook weg. */
window.Laad = function (o) {
  "use strict";
  var d = document.documentElement, box = document.querySelector("[data-laad]"), duur = o.duur || 1700, weg = o.weg || 900;
  if (!box) return; if (!d.classList.contains("laadt")) { box.remove(); return; }
  var taken = [], t0 = 0, vorig = 0, vol = 0;
  function taak(p) { var n = taken.push(0) - 1, ok = function () { taken[n] = 1; }; p.then(ok, ok); }
  if (document.fonts && document.fonts.ready) taak(document.fonts.ready);
  taak(new Promise(function (ok) { if (document.readyState === "complete") ok(); else window.addEventListener("load", ok); }));
  if (o.begin) o.begin(box);
  function beeld(nu) {
    if (!d.classList.contains("laadt")) return;
    if (!t0) t0 = vorig = nu;
    var echt = taken.reduce(function (a, b) { return a + b; }, 0) / taken.length, tijd = Math.min(1, (nu - t0) / duur), doel = echt >= 1 ? tijd : Math.min(tijd, .2 + .6 * echt);
    vol = Math.max(vol, Math.min(doel, vol + (nu - vorig) / duur * 1.8)); vorig = nu;
    o.teken(vol, (nu - t0) / 1000, box);
    if (vol < 1) return requestAnimationFrame(beeld);
    d.classList.add("opent"); d.classList.remove("laadt");
    document.dispatchEvent(new Event("site-open"));
    if (o.open) o.open(box);
    setTimeout(function () { d.classList.remove("opent"); box.remove(); }, weg);
  }
  requestAnimationFrame(beeld);
};
Laad.deel = function (v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); };
Laad.zacht = function (v) { return 1 - Math.pow(1 - v, 3); };
