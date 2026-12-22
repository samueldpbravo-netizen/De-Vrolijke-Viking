/* De Vrolijke Viking: agenda, spelzoeker, dobbelsteen en tafel */
(function () {
  "use strict";
  /* AGENDA. Vaste data staan hier als [jaar, maand, dag, naam, uur, uitleg]. Elke dinsdag komt er vanzelf bij. */
  var AGENDA = [[2027, 1, 31, "Improcessie", "20:00", "Improvisatie in het café, gratis"], [2027, 2, 28, "Improcessie", "20:00", "Improvisatie in het café, gratis"], [2027, 3, 28, "Improcessie", "20:00", "Improvisatie in het café, gratis"], [2027, 4, 25, "Improcessie", "20:00", "Improvisatie in het café, gratis"], [2027, 5, 30, "Improcessie", "20:00", "Improvisatie in het café, gratis"], [2027, 6, 27, "Improcessie", "20:00", "Improvisatie in het café, gratis"]];
  /* SPELLEN. naam, min en max spelers, min en max minuten, niveau 1 tot 3, uitleg, breedte, hoogte, kleur, letterkleur */
  var SPELLEN = [["Blokus", 2, 4, 20, 20, 1, "Leg je kleur vol zonder de zijkanten van je eigen stukken te raken.", 9, 74, "#2a57a5", "#fff"], ["Carcassonne", 2, 5, 35, 35, 1, "Tegel per tegel bouw je steden, wegen en velden, en je steelt die van een ander.", 11, 66, "#7a1f26", "#f2d8a0"], ["Catan", 3, 4, 60, 120, 2, "Ruil schapen voor hout en bouw sneller dan je buren.", 13, 88, "#c4511f", "#ffe9b8"], ["Wingspan", 1, 5, 40, 70, 2, "Lok vogels naar je bos, weide en water. Rustig, maar je wil winnen.", 14, 96, "#a9c3bd", "#1e2f2c"], ["Everdell", 1, 4, 40, 80, 2, "Bouw een stadje met dieren in het bos, seizoen na seizoen.", 14, 92, "#33593a", "#f4e7bf"], ["Wyrmspan", 1, 5, 90, 90, 3, "Wingspan met draken. Je graaft grotten en vult ze.", 14, 96, "#5b4a86", "#f1e6ff"], ["Agricola", 1, 4, 30, 150, 3, "Een boerderij in 1670. Er is altijd te weinig eten en te weinig tijd.", 15, 82, "#d8a93b", "#3a2106"]];
  var K = window.Kit, $ = K.$, $$ = K.$$, rust = K.rust;
  document.documentElement.style.setProperty("--pleister", "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520"><filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".011 .016" numOctaves="5" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .2  0 0 0 0 .05  0 0 0 1.5 -.62"/></filter><rect width="520" height="520" filter="url(#p)" opacity=".42"/></svg>') + "\")");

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
    begin: function (b) { lc = $("[data-steen]", b); poort = $("[data-poort]", b); hout = $(".hout", b); groot = poort.getBoundingClientRect().width; },
    teken: function (v) { var r = Laad.deel(v, 0, .8), rest = Math.pow(1 - r, 2.4); steen(lc, rolstand(0, rest)); var op = Math.abs(Math.sin(r * Math.PI * 2.5)) * (1 - r) * 26; lc.style.transform = "translate(" + (-rest * 60) + "%," + (-op) + "%)"; poort.firstElementChild.style.transform = "rotate(" + rest * -70 + "deg)"; },
    open: function () { var t0 = 0, eind = Math.hypot(innerWidth, innerHeight) / 2 / (groot * .43) * 1.08; requestAnimationFrame(function f(n) { if (!t0) t0 = n; var q = Math.min(1, (n - t0) / 1000), e = q * q * (3 - 2 * q), s = 1 + (eind - 1) * e * e; hout.style.setProperty("--gat", groot * .455 * s * Math.min(1, q * 7) + "px"); poort.style.setProperty("--gr", s); if (q < 1) requestAnimationFrame(f); }); } });

  /* ---------- agenda ---------- */
  function lijst(n) {
    var nu = K.nu(), uit = [], i, start = Date.UTC(nu.j, nu.m, nu.d);
    for (i = 0; i < 190 && uit.length < 60; i++) { var x = new Date(start + i * 864e5), j = x.getUTCFullYear(), m = x.getUTCMonth(), d = x.getUTCDate(); AGENDA.forEach(function (a) { if (a[0] === j && a[1] === m + 1 && a[2] === d) uit.push({ na: i, d: d, m: m, dag: 6, naam: a[3], uur: a[4], uitleg: a[5] }); }); if ((nu.dag + i) % 7 === 1 && i < 15 && !K.feest(m, d)) uit.push({ na: i, d: d, m: m, dag: 1, naam: "Magic draft", uur: "19:30", uitleg: "Magic: The Gathering, elke dinsdag" }); }
    return uit.slice(0, n);
  }
  var kort = ["jan", "feb", "maart", "april", "mei", "juni", "juli", "aug", "sept", "okt", "nov", "dec"], ag = $("[data-agenda]");
  lijst(6).forEach(function (a) { var li = document.createElement("li"); li.innerHTML = "<b>" + a.d + "<small>" + kort[a.m] + "</small></b><div><h3>" + K.esc(a.naam) + "</h3><p>" + (a.na === 0 ? "Vanavond" : a.na === 1 ? "Morgen" : K.dagen[a.dag].charAt(0).toUpperCase() + K.dagen[a.dag].slice(1)) + " om " + a.uur + ". " + K.esc(a.uitleg) + "</p></div>" + (a.na < 7 ? '<a href="#tafel" data-dagkeuze="' + a.na + '">Tafel</a>' : ""); ag.appendChild(li); });
  var van = lijst(1)[0]; $("[data-avond]").textContent = van && van.na === 0 ? "Vanavond " + van.naam + " om " + van.uur : van ? "Binnenkort " + van.naam + ", " + K.dagen[van.dag] + " " + van.d + " " + K.maanden[van.m] : "Vanavond vrij spelen";

  /* ---------- spelzoeker ---------- */
  var S = { n: 4, tijd: 300, niv: 3, spel: "" }, kast = $("[data-dozen]");
  kast.innerHTML = SPELLEN.map(function (s) { return '<button type="button" class="doos" data-spel="' + s[0] + '" aria-pressed="false" style="--b:' + s[7] + ";--h:" + s[8] + "%;--k:" + s[9] + ";--t:" + s[10] + '"><span>' + s[0] + "</span></button>"; }).join("");
  function past(s, n) { return n >= s[1] && n <= s[2] && s[3] <= S.tijd && s[5] <= S.niv; }
  function zoek(n) { return SPELLEN.filter(function (s) { return past(s, n); }); }
  function groep() { var n = S.n; if (n <= 5) return [n]; return n > 10 ? [4, 4, n - 8] : [Math.ceil(n / 2), Math.floor(n / 2)]; }
  function toonSpel() {
    var g = groep(), m = zoek(g[0]), s = SPELLEN.filter(function (q) { return q[0] === S.spel; })[0]; if (g.length > 1) m = m.filter(function (q) { return g.every(function (k) { return past(q, k); }); });
    if (s && m.indexOf(s) < 0) { S.spel = ""; s = null; }
    $$(".doos", kast).forEach(function (b) { var ok = m.some(function (q) { return q[0] === b.dataset.spel; }); b.classList.toggle("weg", !ok); b.setAttribute("aria-pressed", b.dataset.spel === S.spel); });
    var tafels = g.length > 1 ? "Met " + S.n + " verdelen jullie je best over " + (g.length === 2 ? "twee" : "drie") + " tafels, van " + K.lijst(g.map(String)) + ". Voor de andere tafel zoeken we aan de toog iets uit. " : "";
    $("[data-gnaam]").textContent = s ? s[0] : m.length ? (m.length === 1 ? "Eén spel past" : m.length + " spellen passen") : "Vraag het aan de toog";
    $("[data-gtekst]").textContent = s ? tafels + s[6] + " " + (s[1] === s[2] ? s[1] : s[1] + " tot " + s[2]) + " spelers, " + (s[3] === s[4] ? "ongeveer " + s[3] : s[3] + " tot " + s[4]) + " minuten." : tafels + (m.length ? "Tik op een doos die naar voren staat." : "In de kast staat meer dan hier te zien is, dus er is vast iets dat past.");
    $("[data-klaar]").textContent = s ? "Leg " + s[0] + " klaar" : "Reserveer een tafel"; $("[data-aantal]").textContent = S.n; plan();
  }
  $("[data-min]").addEventListener("click", function () { S.n = Math.max(1, S.n - 1); toonSpel(); }); $("[data-plus]").addEventListener("click", function () { S.n = Math.min(12, S.n + 1); toonSpel(); });
  K.keuze($("[data-tijd]"), function (v) { S.tijd = +v; toonSpel(); }); K.keuze($("[data-niveau]"), function (v) { S.niv = +v; toonSpel(); });
  kast.addEventListener("click", function (e) { var b = e.target.closest("[data-spel]"); if (!b || b.classList.contains("weg")) return; S.spel = S.spel === b.dataset.spel ? "" : b.dataset.spel; toonSpel(); });

  var dc = $("[data-d20]"), bezig = false; function rust20(i) { steen(dc, rolstand(i, 0)); } rust20(0); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!bezig) rust20(0); });
  $("[data-rol]").addEventListener("click", function () {
    if (bezig) return; var m = $$(".doos:not(.weg)", kast); if (!m.length) return; bezig = true; var i = Math.floor(Math.random() * 20), keus = m[Math.floor(Math.random() * m.length)].dataset.spel, t0 = 0;
    function klaar() { rust20(i); dc.style.transform = ""; bezig = false; S.spel = keus; toonSpel(); }
    if (rust) return klaar(); requestAnimationFrame(function f(n) { if (!t0) t0 = n; var q = Math.min(1, (n - t0) / 1150), r = Math.pow(1 - q, 2.3); steen(dc, rolstand(i, r)); dc.style.transform = "translateY(" + -Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q) * 34 + "%)"; if (q < 1) requestAnimationFrame(f); else klaar(); });
  });

  /* ---------- tafel ---------- */
  var dag = null, uur = "", pizza = 0, dagen = K.komend(7), db = $("[data-dagen]");
  db.innerHTML = dagen.map(function (d, i) { return '<button type="button" data-w="' + i + '" data-na="' + d.na + '" aria-pressed="false">' + (d.na < 2 ? d.naam.charAt(0).toUpperCase() + d.naam.slice(1) : d.naam.charAt(0).toUpperCase() + d.naam.slice(1) + " " + d.d) + "</button>"; }).join("");
  K.keuze(db, function (v) { dag = dagen[+v]; plan(); }); K.keuze($("[data-uur]"), function (v) { uur = v; plan(); });
  ag.addEventListener("click", function (e) { var a = e.target.closest("[data-dagkeuze]"); if (!a) return; var b = $('[data-na="' + a.dataset.dagkeuze + '"]', db); if (b) b.click(); });
  $("[data-pmin]").addEventListener("click", function () { pizza = Math.max(0, pizza - 1); plan(); }); $("[data-pplus]").addEventListener("click", function () { pizza = Math.min(9, pizza + 1); plan(); });
  function plan() {
    $("[data-pizza]").textContent = pizza; var n = S.n, u = "", i, a, s = SPELLEN.filter(function (q) { return q[0] === S.spel; })[0];
    for (i = 0; i < n; i++) { a = (i / n) * Math.PI * 2 - Math.PI / 2; u += '<g transform="rotate(' + (a * 180 / Math.PI + 90) + ')"><rect x="-37" y="-246" width="74" height="60" rx="13" fill="#5c3a1c" stroke="#1e140c" stroke-width="5"/><path d="M-24-246v60M0-246v60M24-246v60" stroke="#1e140c" stroke-width="2.500" opacity=".5"/></g>'; }
    u += '<circle r="176" fill="#8f5f33" stroke="#1e140c" stroke-width="7"/><g fill="none" stroke="#5c3a1c" stroke-width="4" opacity=".75"><path d="M-160-72H160M-176 0H176M-160 72H160M-108-136H108M-108 136H108"/></g>';
    for (i = 0; i < n; i++) { a = (i / n) * Math.PI * 2 - Math.PI / 2 + .16; u += '<g transform="translate(' + Math.cos(a) * 141 + " " + Math.sin(a) * 141 + ')"><circle r="19" fill="#f6ecdc" stroke="#1e140c" stroke-width="4"/><circle r="12" fill="#d99a1f"/></g>'; }
    if (s) u += '<g transform="rotate(-8)"><rect x="-60" y="-60" width="120" height="120" rx="5" fill="' + s[9] + '" stroke="#1e140c" stroke-width="5"/><text y="7" text-anchor="middle" font-family="Big Shoulders Display" font-weight="800" font-size="' + (s[0].length > 9 ? 24 : 32) + '" fill="' + s[10] + '">' + s[0] + "</text></g>";
    var ps = Math.min(pizza, 4); for (i = 0; i < ps; i++) { a = (i / ps) * Math.PI * 2 + .7; var r = s ? 104 : ps === 1 ? 0 : 74; u += '<g transform="translate(' + Math.cos(a) * r + " " + Math.sin(a) * r + ')"><circle r="' + (s ? 33 : 47) + '" fill="#d9983c" stroke="#1e140c" stroke-width="4"/><circle r="' + (s ? 25 : 38) + '" fill="#c23a1c"/><g fill="#f6e3b0"><circle cx="-10" cy="-8" r="7"/><circle cx="9" cy="-4" r="6"/><circle cx="-2" cy="12" r="7"/></g></g>'; }
    $("[data-tafelplan]").innerHTML = u; $("[data-zin]").textContent = "Tafel voor " + (n === 1 ? "één" : n) + (dag ? ", " + (dag.na < 2 ? dag.naam : dag.vol) : "") + (uur ? " om " + uur : "") + (s ? ", met " + s[0] + " klaar" : "") + (pizza ? (s ? " en " : ", met ") + (pizza === 1 ? "één pizza" : pizza + " pizza's") : "") + ".";
  }
  $("[data-form]").addEventListener("submit", function (e) {
    e.preventDefault(); var naam = this.elements.naam.value.trim(), mis = []; if (!dag) mis.push("kies een avond"); if (!uur) mis.push("kies een uur"); if (!naam) mis.push("vul je naam in"); $("[data-fout]").textContent = mis.length ? "Nog even: " + K.lijst(mis) + "." : ""; if (mis.length) return;
    K.bericht({ kop: "Je vraag aan de toog", naar: "De Vrolijke Viking, 0456 37 63 10", via: "whatsapp", tekst: "Dag Niels,\n\nKan je een tafel vrijhouden voor " + (S.n === 1 ? "1 persoon" : S.n + " personen") + "?\n" + dag.vol.charAt(0).toUpperCase() + dag.vol.slice(1) + " om " + uur + (S.spel ? "\nWe willen " + S.spel + " spelen" + (S.n > 5 ? ", en een tweede spel voor de andere tafel" : "") : "") + (pizza ? "\nEn graag " + (pizza === 1 ? "1 pizza" : pizza + " pizza's") : "") + "\n\nSkål,\n" + naam });
  });
  toonSpel();
})();
