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

/* De Vrolijke Viking: de dobbelsteen valt op 20, dan gaat de ring open */
(function () {
  "use strict";
  if (!document.querySelector("[data-laad]")) return;

  /* ---------- twintigzijdige dobbelsteen ---------- */
  var G = (1 + Math.sqrt(5)) / 2, V = [[-1, G, 0], [1, G, 0], [-1, -G, 0], [1, -G, 0], [0, -1, G], [0, 1, G], [0, -1, -G], [0, 1, -G], [G, 0, -1], [G, 0, 1], [-G, 0, -1], [-G, 0, 1]].map(function (v) { var l = Math.hypot(v[0], v[1], v[2]); return v.map(function (q) { return q / l; }); }),
    F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], NR = [20, 8, 14, 2, 12, 18, 6, 10, 16, 4, 1, 13, 7, 19, 9, 3, 15, 11, 5, 17];
  function min(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function kruis(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function een(a) { var l = Math.hypot(a[0], a[1], a[2]); return a.map(function (q) { return q / l; }); }
  var VL = F.map(function (f) { var a = V[f[0]], b = V[f[1]], c = V[f[2]], m = [0, 1, 2].map(function (i) { return (a[i] + b[i] + c[i]) / 3; }), n = een(m), op = een(min(a, m)); return { m: m, n: n, op: op, re: kruis(op, n) }; });
  function keer(M, v) { return [dot(M[0], v), dot(M[1], v), dot(M[2], v)]; }
  function draai(as, h) { var c = Math.cos(h), s = Math.sin(h), t = 1 - c, x = as[0], y = as[1], z = as[2]; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; }
  function maal(A, B) { return A.map(function (r) { return [0, 1, 2].map(function (j) { return r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]; }); }); }
  function stand(i) { var v = VL[i]; return [v.re, v.op, v.n]; } /* zet vlak i recht naar voren */
  function steen(c, M) {
    var x = c.getContext("2d"), s = c.width, r = s * .47, li = een([-.45, .7, .75]); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, s, s); x.lineJoin = "round";
    F.forEach(function (f, i) { var n = keer(M, VL[i].n); if (n[2] <= .02) return; var P = f.map(function (k) { var q = keer(M, V[k]); return [s / 2 + q[0] * r, s / 2 - q[1] * r]; }), h = .42 + .62 * Math.max(0, dot(n, li)); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); P.forEach(function (p, j) { j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); x.fillStyle = "rgb(" + Math.round(28 * h * 1.15) + "," + Math.round(138 * h) + "," + Math.round(126 * h) + ")"; x.fill(); x.strokeStyle = "#0b2f2b"; x.lineWidth = s * .008; x.stroke();
      var m = keer(M, VL[i].m), a = keer(M, VL[i].re), b = keer(M, VL[i].op), g = r / 100; x.setTransform(a[0] * g, -a[1] * g, -b[0] * g, b[1] * g, s / 2 + m[0] * r, s / 2 - m[1] * r); x.fillStyle = "#fbf3df"; x.globalAlpha = Math.min(1, n[2] * 1.8); x.font = "800 " + (NR[i] > 9 ? 36 : 40) + "px 'Big Shoulders Display', Impact, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(NR[i], 0, 3); if (NR[i] === 6 || NR[i] === 9) x.fillRect(-9, 21, 18, 4); x.globalAlpha = 1; });
  }
  function rolstand(i, rest) { return maal(maal(draai(een([.8, .5, .3]), rest * 15), draai([0, 0, 1], rest * 3)), stand(i)); }

  /* laadscherm */
  var lc, poort, hout, groot;
  Laad({ duur: 1650, weg: 1050,
    begin: function (b) { lc = b.querySelector("[data-steen]"); poort = b.querySelector("[data-poort]"); hout = b.querySelector(".hout"); groot = poort.getBoundingClientRect().width; },
    teken: function (v) { var r = Laad.deel(v, 0, .8), rest = Math.pow(1 - r, 2.4); steen(lc, rolstand(0, rest)); var op = Math.abs(Math.sin(r * Math.PI * 2.5)) * (1 - r) * 26; lc.style.transform = "translate(" + (-rest * 60) + "%," + (-op) + "%)"; poort.firstElementChild.style.transform = "rotate(" + rest * -70 + "deg)"; },
    open: function () { var t0 = 0, eind = Math.hypot(innerWidth, innerHeight) / 2 / (groot * .43) * 1.08; requestAnimationFrame(function f(n) { if (!t0) t0 = n; var q = Math.min(1, (n - t0) / 1000), e = q * q * (3 - 2 * q), s = 1 + (eind - 1) * e * e; hout.style.setProperty("--gat", groot * .455 * s * Math.min(1, q * 7) + "px"); poort.style.setProperty("--gr", s); if (q < 1) requestAnimationFrame(f); }); } });
})();
