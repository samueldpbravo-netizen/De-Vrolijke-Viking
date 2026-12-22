/* Basis: menu, live openingsuren, berichtvenster, verschijnen bij scrollen, jobpagina */
(function () {
  "use strict";
  var d = document, h = d.documentElement, K = window.Kit = {}, Z = window.ZAAK || {};
  K.$ = function (s, r) { return (r || d).querySelector(s); };
  K.$$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  K.rust = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  K.esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  K.dagen = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];
  K.maanden = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
  K.klok = function (m) { m = (m + 1440) % 1440; return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); };
  K.min = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };

  /* tijd in Brussel, dag 0 is maandag */
  K.nu = function () {
    var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    var n = { dag: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(o.weekday), min: +o.hour * 60 + +o.minute, j: +o.year, m: +o.month - 1, d: +o.day };
    var t = /[?&]nu=(\d)-(\d\d:\d\d)/.exec(location.search); if (t) { n.dag = +t[1]; n.min = K.min(t[2]); }
    return n;
  };
  /* de komende dagen, met naam en datum */
  K.komend = function (aantal, vanaf) {
    var n = K.nu(), uit = [];
    for (var i = vanaf || 0; uit.length < aantal; i++) { var x = new Date(Date.UTC(n.j, n.m, n.d + i)); if (!K.feest(x.getUTCMonth(), x.getUTCDate())) uit.push({ dag: (n.dag + i) % 7, d: x.getUTCDate(), m: x.getUTCMonth(), na: i, naam: i === 0 ? "vandaag" : i === 1 ? "morgen" : K.dagen[(n.dag + i) % 7], vol: K.dagen[(n.dag + i) % 7] + " " + x.getUTCDate() + " " + K.maanden[x.getUTCMonth()] }); }
    return uit;
  };
  /* 25 december en 1 januari: uren zijn dan bijna nooit gewoon, dus dan vragen we om te bellen */
  K.feest = function (m, dd) { return (m === 11 && dd === 25) || (m === 0 && dd === 1); };
  function blokken(dag) { var u = (Z.uren || [])[dag]; return u == null ? null : u.map(function (b) { var a = K.min(b[0]), e = K.min(b[1]); return [a, e <= a ? e + 1440 : e]; }); }
  K.blokken = blokken;
  K.status = function () {
    if (!Z.uren) return null;
    var n = K.nu(), g = blokken((n.dag + 6) % 7) || [], v = blokken(n.dag), i, j, b;
    for (i = 0; i < g.length; i++) if (g[i][1] > 1440 && n.min < g[i][1] - 1440) return { open: true, tot: g[i][1], tekst: "Nu open tot " + K.klok(g[i][1]) };
    if (K.feest(n.m, n.d)) return { open: null, tekst: "Feestdag, bel even" };
    if (v === null) return { open: null, tekst: "Bel even of we open zijn" };
    for (i = 0; i < v.length; i++) if (n.min >= v[i][0] && n.min < v[i][1]) return { open: true, tot: v[i][1], tekst: "Nu open tot " + K.klok(v[i][1]) };
    for (j = 0; j < 8; j++) { var x = new Date(Date.UTC(n.j, n.m, n.d + j)); if (K.feest(x.getUTCMonth(), x.getUTCDate())) continue; b = blokken((n.dag + j) % 7); if (b === null) return { open: false, tekst: "Nu dicht" }; for (i = 0; i < b.length; i++) if (j > 0 || b[i][0] > n.min) return { open: false, tekst: "Nu dicht, open " + (j === 0 ? "" : j === 1 ? "morgen " : K.dagen[(n.dag + j) % 7] + " ") + "om " + K.klok(b[i][0]) }; }
    return { open: false, tekst: "Nu dicht" };
  };
  function toonStatus() { var s = K.status(); if (!s) return; K.$$("[data-status]").forEach(function (e) { e.textContent = s.tekst; e.dataset.open = s.open === null ? "vraag" : s.open ? "ja" : "nee"; }); }
  toonStatus(); setInterval(toonStatus, 30000); K.toonStatus = toonStatus;
  K.$$("[data-uren]").forEach(function (t) {
    var n = K.nu();
    t.innerHTML = K.dagen.map(function (dag, i) { var u = Z.uren[i]; return "<tr" + (i === n.dag ? ' class="nu"' : "") + '><th scope="row">' + dag.charAt(0).toUpperCase() + dag.slice(1) + "</th><td>" + (u == null ? "Bel even" : u.length ? u.map(function (b) { return b[0] + " tot " + b[1]; }).join("<br>") : "Gesloten") + "</td></tr>"; }).join("");
  });

  /* menu, melding, niet inzoomen */
  var mk = K.$(".menuknop");
  if (mk) {
    mk.addEventListener("click", function () { mk.setAttribute("aria-expanded", h.classList.toggle("menu-open")); });
    K.$$(".top nav a").forEach(function (a) { a.addEventListener("click", function () { h.classList.remove("menu-open"); mk.setAttribute("aria-expanded", "false"); }); });
    d.addEventListener("click", function (e) { if (h.classList.contains("menu-open") && !e.target.closest(".top")) { h.classList.remove("menu-open"); mk.setAttribute("aria-expanded", "false"); } });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { h.classList.remove("menu-open"); mk.setAttribute("aria-expanded", "false"); } });
  }
  var dm = K.$(".demo button"); if (dm) dm.addEventListener("click", function () { dm.parentNode.remove(); });
  ["gesturestart", "gesturechange"].forEach(function (g) { d.addEventListener(g, function (e) { e.preventDefault(); }, { passive: false }); });

  /* verschijnen */
  var io = "IntersectionObserver" in window && !K.rust ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: .08 }) : null;
  K.kijk = function () { K.$$("[data-in]:not(.in)").forEach(function (e) { if (io) io.observe(e); else e.classList.add("in"); }); };
  K.kijk();
  /* roept f aan zodra e in beeld komt en weer als het uit beeld gaat */
  K.inbeeld = function (e, f, marge) { if (!("IntersectionObserver" in window)) return f(true); new IntersectionObserver(function (x) { f(x[x.length - 1].isIntersecting); }, { rootMargin: marge || "0px" }).observe(e); };

  /* berichtvenster: toont het bericht dat klaarstaat. In de demo wordt niets verstuurd. */
  K.bericht = function (o) {
    var b = K.$("dialog.brief"); if (!b) { b = d.createElement("dialog"); b.className = "brief"; b.setAttribute("aria-labelledby", "briefkop"); d.body.appendChild(b); b.addEventListener("click", function (e) { if (e.target === b || e.target.closest(".dicht")) b.close(); }); }
    var via = { sms: "sms", whatsapp: "WhatsApp", mail: "mail" }[o.via] || "";
    b.innerHTML = '<div class="in"><button type="button" class="dicht" aria-label="Sluiten">&times;</button><h3 id="briefkop" tabindex="-1" autofocus>' + K.esc(o.kop) + "</h3>" + (o.naar ? '<p class="naar">Naar ' + K.esc(o.naar) + "</p>" : "") +
      '<p class="tekst">' + K.esc(o.tekst) + "</p>" + (o.fotos && o.fotos.length ? '<div class="fotos">' + o.fotos.map(function (f) { return '<img alt="Je foto" src="' + f + '">'; }).join("") + "</div>" : "") +
      '<div class="acties">' + (o.link ? '<a class="knop" target="_blank" rel="noopener" href="' + K.esc(o.link) + '">' + K.esc(o.linktekst || "Openen") + "</a>" : "") + '<button type="button" class="knop' + (o.link ? " stil" : "") + '" data-kopieer>Kopieer de tekst</button></div>' +
      '<p class="uitleg">' + (o.uitleg ? K.esc(o.uitleg) : "Dit is een demo, er wordt niets verstuurd. Op de echte site opent hier " + via + " met dit bericht klaar" + (o.fotos ? ", foto's erbij" : "") + ".") + "</p></div>";
    K.$("[data-kopieer]", b).addEventListener("click", function () { var k = this; (navigator.clipboard ? navigator.clipboard.writeText(o.tekst) : Promise.reject()).then(function () { k.textContent = "Gekopieerd"; }, function () { var r = d.createRange(); r.selectNodeContents(K.$(".tekst", b)); getSelection().removeAllRanges(); getSelection().addRange(r); k.textContent = "Tekst is geselecteerd"; }); });
    if (b.showModal) b.showModal(); else b.setAttribute("open", "");
  };
  /* foto's kiezen: ze blijven op het toestel, alleen een voorbeeldje op de pagina */
  K.fotos = function (veld, vak, max) {
    var lijst = [];
    function teken() { vak.innerHTML = lijst.map(function (u, i) { return '<button type="button" data-weg="' + i + '" aria-label="Foto ' + (i + 1) + ' weghalen"><img alt="" src="' + u + '"></button>'; }).join(""); }
    veld.addEventListener("change", function () { [].slice.call(veld.files).slice(0, (max || 4) - lijst.length).forEach(function (f) { if (/^image\//.test(f.type)) lijst.push(URL.createObjectURL(f)); }); veld.value = ""; teken(); });
    vak.addEventListener("click", function (e) { var b = e.target.closest("[data-weg]"); if (b) { URL.revokeObjectURL(lijst.splice(+b.dataset.weg, 1)[0]); teken(); } });
    return lijst;
  };
  /* knoppengroep: één keuze */
  K.keuze = function (groep, f) {
    groep.addEventListener("click", function (e) { var b = e.target.closest("button[data-w]"); if (!b || b.disabled) return; K.$$("button[data-w]", groep).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); f(b.dataset.w, b); });
  };
  K.lijst = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " en " + a[a.length - 1]; };

  /* jobpagina */
  var w = K.$("[data-werken]");
  if (w) {
    var rol = "", mom = {}, uit = function (n, t) { K.$('[data-uit="' + n + '"]').textContent = t || "\u2026"; };
    K.keuze(K.$(".rollen", w), function (v) { rol = v; bij(); });
    K.$(".momenten", w).addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var aan = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", aan); mom[b.dataset.m] = aan; bij(); });
    var veld = function (n) { return K.$('[name="' + n + '"]', w).value.trim(); };
    var momenten = function () { return K.$$(".momenten button", w).filter(function (b) { return mom[b.dataset.m]; }).map(function (b) { return b.dataset.m; }); };
    var bij = function () { uit("rol", rol); uit("mom", momenten().join(", ")); uit("naam", veld("naam") + (veld("leeftijd") ? ", " + veld("leeftijd") + " jaar" : "")); uit("over", veld("over")); };
    w.addEventListener("input", bij); bij();
    w.addEventListener("submit", function (e) {
      e.preventDefault(); var fout = K.$("[data-fout]", w), mis = [];
      if (!rol) mis.push("kies wat je wil doen"); if (!momenten().length) mis.push("duid aan wanneer je kan"); if (!veld("naam")) mis.push("vul je naam in"); if (!veld("contact")) mis.push("vul je gsm-nummer in");
      fout.textContent = mis.length ? "Nog even: " + K.lijst(mis) + "." : ""; if (mis.length) return;
      K.bericht({ kop: "Je kaartje is klaar", naar: Z.werkNaar || Z.naam, via: Z.werkVia || "mail", tekst: "Dag " + (Z.aanspreking || Z.naam) + ",\n\nIk wil graag komen werken: " + rol.toLowerCase() + ".\nIk kan op " + momenten().join(", ") + ".\n" + (veld("over") ? "\n" + veld("over") + "\n" : "") + "\n" + veld("naam") + (veld("leeftijd") ? ", " + veld("leeftijd") + " jaar" : "") + "\n" + veld("contact") });
    });
  }
})();
