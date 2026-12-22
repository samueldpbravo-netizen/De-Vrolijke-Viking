// ===== Instellingen =====
// Reserveren: link naar hun Google-formulier. Pas enkel deze regel aan als ze een ander systeem nemen.
var RESERVEER_LINK = "https://forms.gle/emtnxMnHSQr22y62A";

// Openingsuren in minuten na middernacht; sluiten na middernacht = meer dan 24 * 60.
// 0 = zondag, 1 = maandag, ...
var UREN = {
  0: [17 * 60, 24 * 60],
  1: [16 * 60, 25 * 60],
  2: [16 * 60, 25 * 60],
  3: [16 * 60, 25 * 60],
  4: [16 * 60, 25 * 60],
  5: [15 * 60 + 30, 25 * 60],
  6: [17 * 60, 24 * 60]
};
var DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];

document.querySelectorAll("[data-reserveer]").forEach(function (a) {
  a.href = RESERVEER_LINK;
});

function tijdInGent() {
  try {
    var d = {};
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Brussels", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date()).forEach(function (p) { d[p.type] = p.value; });
    return {
      dag: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(d.weekday),
      min: parseInt(d.hour, 10) * 60 + parseInt(d.minute, 10),
      iso: d.year + "-" + d.month + "-" + d.day
    };
  } catch (e) {
    var n = new Date();
    var iso = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0");
    return { dag: n.getDay(), min: n.getHours() * 60 + n.getMinutes(), iso: iso };
  }
}

function uur(m) {
  m = m % (24 * 60);
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}

function toonStatus() {
  var nu = tijdInGent();
  var el = document.querySelector("[data-status]");
  var gisteren = UREN[(nu.dag + 6) % 7];
  var vandaag = UREN[nu.dag];
  var tekst, open = false;

  if (gisteren && gisteren[1] > 24 * 60 && nu.min < gisteren[1] - 24 * 60) {
    open = true; tekst = "Nu open tot " + uur(gisteren[1]);
  } else if (vandaag && nu.min >= vandaag[0] && nu.min < vandaag[1]) {
    open = true; tekst = "Nu open tot " + uur(vandaag[1]);
  } else if (vandaag && nu.min < vandaag[0]) {
    tekst = "Nu dicht, vandaag open om " + uur(vandaag[0]);
  } else {
    var morgen = UREN[(nu.dag + 1) % 7];
    tekst = "Nu dicht, morgen open om " + uur(morgen[0]);
  }
  if (el) { el.textContent = tekst; el.classList.toggle("open", open); }

  // Na middernacht hoort de nacht nog bij de vorige dag
  var toonDag = (gisteren && nu.min < gisteren[1] - 24 * 60) ? (nu.dag + 6) % 7 : nu.dag;
  document.querySelectorAll(".uren-tabel tr").forEach(function (tr) {
    tr.classList.toggle("vandaag", parseInt(tr.getAttribute("data-dag"), 10) === toonDag);
  });
  return nu;
}

// ===== Agenda: voorbije activiteiten verbergen, maximaal 6 tonen =====
function toonAgenda(nu) {
  var lijst = document.querySelector("[data-agenda]");
  if (!lijst) return;
  var getoond = 0;
  lijst.querySelectorAll("li[data-datum]").forEach(function (li) {
    var komt = li.getAttribute("data-datum") >= nu.iso;
    li.hidden = !komt || getoond >= 6;
    if (komt && getoond < 6) getoond++;
  });
  if (getoond === 0 && !lijst.querySelector(".agenda-leeg")) {
    var leeg = document.createElement("li");
    leeg.className = "agenda-leeg";
    leeg.textContent = "Nieuwe activiteiten volgen. Kijk op Instagram voor het laatste nieuws.";
    lijst.appendChild(leeg);
  }
}

toonAgenda(toonStatus());
setInterval(toonStatus, 60000);
