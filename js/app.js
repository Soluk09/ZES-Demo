// Zustand, Klicks, Tastatur und Start der Demo.

let Z = null;
let letzteMinute = null;
let hinweisTimer = null;
let zeigerZiel = null;
let dialogAusloeser = null;
const el = {};

// Zustand der Oberfläche

function startUi() {
  const personen = {};
  for (const benutzer of BENUTZER) personen[benutzer.person] = personUi(benutzer.ansichten[0]);
  personen.sm.antrag = { art: 'Ferien', von: '2026-12-21', bis: '2026-12-31', stellvertretung: 'jb', bemerkung: '' };
  return {
    benutzer: 'sm', personen, pbMonat: plusMonate(monatVon(heute()), -1), neuesProjekt: leeresProjekt(),
    anforderungen: false, handy: false, menue: false, dialog: null, letzteAnsicht: null
  };
}

function personUi(ansicht) {
  return {
    ansicht, woche: montagDerWoche(heute()), offenerTag: null, kalender: monatVon(heute()),
    monat: plusMonate(monatVon(heute()), -1), antrag: leererAntrag(),
    auswahl: null, gestopptUm: null, wechseln: false, projekt: null
  };
}

function leererAntrag() {
  return { art: 'Ferien', von: '', bis: '', stellvertretung: '', bemerkung: '' };
}

function leeresProjekt() {
  return { nummer: '', budget: '', bezeichnung: '', leitung: 'mb', fehler: [] };
}

function meinUi() {
  return Z.ui.personen[Z.ui.benutzer];
}

function aktuelleAnsicht() {
  const erlaubt = aktiverBenutzer().ansichten;
  return erlaubt.includes(meinUi().ansicht) ? meinUi().ansicht : erlaubt[0];
}

// Vorbelegung für Start und Nachtragen: letzte Auswahl, sonst die letzte Buchung
function aktuelleAuswahl(personId) {
  const ui = Z.ui.personen[personId];
  if (ui && ui.auswahl) return ui.auswahl;
  const letzte = letzteBuchung(personId);
  if (letzte) return { projekt: letzte.projekt, taetigkeit: letzte.taetigkeit, ort: letzte.ort };
  return { projekt: Z.projekte[0].nr, taetigkeit: TAETIGKEITEN[0], ort: ORTE[0] };
}

function letzteBuchung(personId) {
  let letzte = null;
  for (const b of Z.buchungen) {
    if (b.person !== personId) continue;
    if (!letzte || b.datum > letzte.datum || (b.datum === letzte.datum && b.von > letzte.von)) letzte = b;
  }
  return letzte;
}

function istSchmal() {
  return el.app.clientWidth <= 720;
}

// Zeichnen

// Beim Neuzeichnen wird das fokussierte Element ersetzt. Damit die Bedienung per Tastatur
// weiterläuft, bekommt danach dasselbe Bedienelement wieder den Fokus.
function fokusSelektor() {
  const aktiv = document.activeElement;
  if (!aktiv || aktiv === document.body || !el.app.contains(aktiv)) return null;
  if (aktiv.closest('.menue')) return '.benutzer-knopf';
  if (aktiv.dataset.feld) return '[data-feld="' + CSS.escape(aktiv.dataset.feld) + '"]';
  if (!aktiv.dataset.aktion) return null;
  return '[data-aktion="' + CSS.escape(aktiv.dataset.aktion) + '"]'
    + (aktiv.dataset.wert === undefined ? '' : '[data-wert="' + CSS.escape(aktiv.dataset.wert) + '"]');
}

function fokusWiederherstellen(selektor) {
  const aktiv = document.activeElement;
  if (!selektor || (aktiv && aktiv !== document.body && aktiv.isConnected)) return;
  const element = el.app.querySelector(selektor);
  if (element) element.focus({ preventScroll: true });
}

function zeichnen() {
  const fokus = fokusSelektor();
  el.app.classList.toggle('anf-an', Z.ui.anforderungen);
  document.body.classList.toggle('handy-ansicht', Z.ui.handy);
  el.desktopKnopf.hidden = !Z.ui.handy;
  kopfZeichnen();
  el.tabs.innerHTML = tabsHtml();
  inhaltZeichnen();
  dialogZeichnen();
  fokusWiederherstellen(fokus);
}

function kopfZeichnen() {
  const fokus = fokusSelektor();
  el.kopf.innerHTML = kopfHtml();
  fokusWiederherstellen(fokus);
}

// Beim Neuzeichnen derselben Ansicht bleiben die Scroll-Positionen erhalten.
function inhaltZeichnen() {
  const fokus = fokusSelektor();
  const ansicht = aktuelleAnsicht();
  const schluessel = Z.ui.benutzer + '/' + ansicht;
  const oben = el.inhalt.scrollTop;
  const seitlich = {};
  for (const bereich of el.inhalt.querySelectorAll('[data-scroll]')) seitlich[bereich.dataset.scroll] = bereich.scrollLeft;
  el.inhalt.innerHTML = '<div class="seite">' + ANSICHTEN[ansicht].zeichnen() + '</div>';
  if (schluessel === Z.ui.letzteAnsicht) {
    el.inhalt.scrollTop = oben;
    for (const bereich of el.inhalt.querySelectorAll('[data-scroll]')) bereich.scrollLeft = seitlich[bereich.dataset.scroll] || 0;
  } else {
    el.inhalt.scrollTop = 0;
  }
  Z.ui.letzteAnsicht = schluessel;
  fokusWiederherstellen(fokus);
}

function dialogZeichnen() {
  if (!Z.ui.dialog) {
    if (!el.dialog.innerHTML) return;
    el.dialog.innerHTML = '';
    // Nach dem Schliessen zurück zum Knopf, der den Dialog geöffnet hat
    fokusWiederherstellen(dialogAusloeser);
    dialogAusloeser = null;
    return;
  }
  el.dialog.innerHTML = '<div class="dialog-hintergrund"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-titel">'
    + dialogHtml(Z.ui.dialog) + '</div></div>';
}

function dialogPruefungZeichnen() {
  const bereich = document.getElementById('dialog-pruefung');
  if (!bereich) return;
  const ergebnis = buchungErgebnis(Z.ui.dialog);
  bereich.innerHTML = ergebnis.html;
  el.dialog.querySelector('[data-aktion="speichern"]').disabled = !ergebnis.ok;
}

function antragPruefungZeichnen() {
  const bereich = document.getElementById('antrag-pruefung');
  if (bereich) bereich.innerHTML = antragPruefungHtml(Z.ui.benutzer, meinUi().antrag);
}

function hinweisZeigen(text) {
  el.hinweis.textContent = text;
  el.hinweis.hidden = false;
  clearTimeout(hinweisTimer);
  hinweisTimer = setTimeout(() => { el.hinweis.hidden = true; }, 3000);
}

function detailsZeigen() {
  const details = el.inhalt.querySelector('.tagesdetails');
  if (details) details.scrollIntoView({ block: 'nearest' });
}

// Benutzer und Ansichten

function benutzerWechseln(personId) {
  Z.ui.benutzer = personId;
  Z.ui.menue = false;
  zeichnen();
  const benutzer = aktiverBenutzer();
  hinweisZeigen('Angemeldet als ' + vollerName(personId) + ', ' + benutzer.rolle);
}

function ansichtWechseln(ansicht) {
  const ui = meinUi();
  ui.ansicht = ansicht;
  ui.wechseln = false;
  Z.ui.menue = false;
  zeichnen();
}

function wocheZeigen(datum, mitDetails) {
  const ui = meinUi();
  ui.woche = montagDerWoche(datum);
  ui.offenerTag = mitDetails ? datum : null;
  if (aktiverBenutzer().ansichten.includes('woche')) ui.ansicht = 'woche';
  zeichnen();
  if (mitDetails) detailsZeigen();
}

// Zeitmessung

function zeitmessungStarten() {
  const personId = Z.ui.benutzer;
  const auswahl = aktuelleAuswahl(personId);
  const tag = heute();
  const letztesEnde = buchungenAm(personId, tag).reduce((ende, b) => Math.max(ende, b.bis), 0);
  const von = Math.max(jetztMinute(), letztesEnde);
  Z.laufend[personId] = { datum: tag, von, ...auswahl, bemerkung: '', mobil: istSchmal() };
  meinUi().gestopptUm = null;
  inhaltZeichnen();
  hinweisZeigen('Zeitmessung gestartet: ' + auswahl.projekt + ' ' + auswahl.taetigkeit + ', ab ' + uhrzeit(von));
}

// Beendet die laufende Zeitmessung als normale Buchung, mindestens 1 Minute lang.
function laufendBeenden(personId) {
  const lauf = Z.laufend[personId];
  const ende = lauf.datum === heute() ? jetztMinute() : 24 * 60;
  delete Z.laufend[personId];
  const buchung = neueBuchung(Z, {
    person: personId, datum: lauf.datum, von: lauf.von, bis: Math.max(lauf.von + 1, ende),
    projekt: lauf.projekt, taetigkeit: lauf.taetigkeit, ort: lauf.ort, bemerkung: lauf.bemerkung, mobil: lauf.mobil
  });
  indexAufbauen();
  return buchung;
}

function zeitmessungStoppen() {
  const ui = meinUi();
  const buchung = laufendBeenden(Z.ui.benutzer);
  ui.auswahl = { projekt: buchung.projekt, taetigkeit: buchung.taetigkeit, ort: buchung.ort };
  ui.gestopptUm = buchung.bis;
  ui.wechseln = false;
  inhaltZeichnen();
  hinweisZeigen('Gebucht: ' + buchung.projekt + ' ' + buchung.taetigkeit + ', ' + dauer(buchung.bis - buchung.von) + ' h');
}

function wechselnAnzeigen() {
  const laufend = Z.laufend[Z.ui.benutzer];
  const ui = meinUi();
  ui.auswahl = { projekt: laufend.projekt, taetigkeit: laufend.taetigkeit, ort: laufend.ort };
  ui.wechseln = true;
  inhaltZeichnen();
}

// Stoppt die laufende Buchung und startet die neue ohne Lücke.
function wechselnAusfuehren() {
  const personId = Z.ui.benutzer;
  const auswahl = aktuelleAuswahl(personId);
  const alt = laufendBeenden(personId);
  const von = alt.datum === heute() ? alt.bis : jetztMinute();
  Z.laufend[personId] = { datum: heute(), von, ...auswahl, bemerkung: '', mobil: istSchmal() };
  const ui = meinUi();
  ui.wechseln = false;
  ui.gestopptUm = null;
  inhaltZeichnen();
  hinweisZeigen('Gebucht: ' + alt.projekt + ' ' + alt.taetigkeit + ', ' + dauer(alt.bis - alt.von) + ' h. Weiter mit '
    + auswahl.projekt + ' ' + auswahl.taetigkeit + '.');
}

// Dialog Zeit nachtragen / Buchung bearbeiten

function neueBuchungOeffnen() {
  const personId = Z.ui.benutzer;
  const tag = heute();
  const auswahl = aktuelleAuswahl(personId);
  const werte = { datum: tag, von: '', bis: '', ...auswahl, bemerkung: '' };
  const liste = buchungenAm(personId, tag);
  if (!Z.laufend[personId] && liste.length) {
    const von = Math.max(...liste.map(b => b.bis));
    werte.von = uhrzeit(von);
    werte.bis = uhrzeit(Math.min(von + 60, jetztMinute()));
  }
  dialogOeffnen({ art: 'buchung', id: null, werte });
}

function buchungBearbeiten(id) {
  const buchung = Z.buchungen.find(b => b.id === Number(id) && b.person === Z.ui.benutzer);
  if (!buchung) return;
  dialogOeffnen({
    art: 'buchung', id: buchung.id,
    werte: {
      datum: buchung.datum, von: uhrzeit(buchung.von), bis: uhrzeit(buchung.bis), projekt: buchung.projekt,
      taetigkeit: buchung.taetigkeit, ort: buchung.ort, bemerkung: buchung.bemerkung
    }
  });
}

function dialogOeffnen(dialog) {
  dialogAusloeser = fokusSelektor();
  Z.ui.dialog = dialog;
  if (Z.ui.menue) {
    Z.ui.menue = false;
    kopfZeichnen();
  }
  dialogZeichnen();
  const erstes = el.dialog.querySelector('input, select, textarea, button');
  if (erstes) erstes.focus();
}

function dialogSchliessen() {
  Z.ui.dialog = null;
  dialogZeichnen();
}

function buchungSpeichern() {
  const dialog = Z.ui.dialog;
  const personId = Z.ui.benutzer;
  const pruefung = buchungPruefen(personId, dialog.werte, dialog.id);
  if (pruefung.fehler.length) return;
  const w = dialog.werte;
  const werte = {
    datum: w.datum, von: pruefung.von, bis: pruefung.bis, projekt: w.projekt,
    taetigkeit: w.taetigkeit, ort: w.ort, bemerkung: w.bemerkung.trim().slice(0, 80)
  };
  if (dialog.id) {
    Object.assign(Z.buchungen.find(b => b.id === dialog.id), werte);
  } else {
    neueBuchung(Z, { person: personId, ...werte, mobil: istSchmal() });
  }
  indexAufbauen();
  Z.ui.dialog = null;
  dialogZeichnen();
  inhaltZeichnen();
  const text = werte.projekt + ' ' + werte.taetigkeit + ', ' + dauer(werte.bis - werte.von) + ' h';
  hinweisZeigen(dialog.id ? 'Buchung gespeichert: ' + text : 'Nachgetragen: ' + text);
}

function buchungLoeschen() {
  const id = Z.ui.dialog.id;
  Z.buchungen = Z.buchungen.filter(b => b.id !== id);
  indexAufbauen();
  Z.ui.dialog = null;
  dialogZeichnen();
  inhaltZeichnen();
  hinweisZeigen('Buchung gelöscht');
}

// Abwesenheiten

function antragEinreichen() {
  const personId = Z.ui.benutzer;
  const ui = meinUi();
  const antrag = ui.antrag;
  if (antragPruefen(personId, antrag).fehler) return;
  const vertraulich = istVertraulich(antrag.art);
  Z.abwesenheiten.push({
    id: Math.max(0, ...Z.abwesenheiten.map(a => a.id)) + 1, person: personId, art: antrag.art,
    von: antrag.von, bis: antrag.bis, status: vertraulich ? 'erfasst' : 'beantragt',
    bemerkung: antrag.bemerkung.trim().slice(0, 80), stellvertretung: antrag.stellvertretung || null
  });
  ui.kalender = monatVon(antrag.von);
  ui.antrag = leererAntrag();
  inhaltZeichnen();
  hinweisZeigen(vertraulich ? antrag.art + ' erfasst, geht an das Personalbüro'
    : 'Antrag eingereicht, geht an ' + vollerName(vorgesetzteVon(personId)));
}

function antragZurueckziehen(id) {
  const index = Z.abwesenheiten.findIndex(a => a.id === Number(id) && a.person === Z.ui.benutzer && a.status === 'beantragt');
  if (index < 0) return;
  Z.abwesenheiten.splice(index, 1);
  inhaltZeichnen();
  hinweisZeigen('Antrag zurückgezogen');
}

function antragEntscheiden(id, status) {
  const antrag = Z.abwesenheiten.find(a => a.id === Number(id) && a.status === 'beantragt');
  if (!antrag || vorgesetzteVon(antrag.person) !== Z.ui.benutzer) return;
  antrag.status = status;
  inhaltZeichnen();
  hinweisZeigen('Antrag von ' + vollerName(antrag.person) + ' ' + status);
}

function monatVisieren() {
  const ui = meinUi();
  if (!kannVisieren(ui.monat)) return;
  Z.visa[ui.monat] = Z.visa[ui.monat] || {};
  Z.visa[ui.monat][Z.ui.benutzer] = heute();
  inhaltZeichnen();
  hinweisZeigen(monatText(ui.monat) + ' visiert');
}

// Stammdaten

function projektErfassen() {
  const np = Z.ui.neuesProjekt;
  const nummer = np.nummer.trim().toUpperCase();
  const bezeichnung = np.bezeichnung.trim();
  const budget = Number(np.budget);
  const fehler = [];
  if (!/^P-\d{4}$/.test(nummer)) fehler.push('Nummer im Format P-0000 eingeben.');
  else if (projektMit(nummer)) fehler.push(nummer + ' ist schon vorhanden.');
  if (!bezeichnung) fehler.push('Bezeichnung eingeben.');
  if (!(budget > 0)) fehler.push('Budget muss grösser als 0 h sein.');
  np.fehler = fehler;
  if (fehler.length) {
    inhaltZeichnen();
    return;
  }
  const farbe = PROJEKTFARBEN[kundenProjekte().length % PROJEKTFARBEN.length];
  const projekt = {
    nr: nummer, name: bezeichnung, leitung: np.leitung, farbe, start: heute(),
    taetigkeiten: TAETIGKEITEN.slice(), vortrag: 0, quote: null, budget
  };
  Z.projekte.splice(Z.projekte.findIndex(p => p.nr === 'INT'), 0, projekt);
  Z.ui.neuesProjekt = leeresProjekt();
  inhaltZeichnen();
  hinweisZeigen(nummer + ' erfasst und ab sofort in der Zeiterfassung wählbar');
}

// CSV für die Lohnbuchhaltung

function csvKopieren() {
  const text = csvFuerMonat(Z.ui.dialog.monat);
  const fertig = () => hinweisZeigen('CSV in die Zwischenablage kopiert');
  const ersatz = () => (kopierenMitAuswahl() ? fertig() : hinweisZeigen('Kopieren nicht möglich. Bitte Text markieren und kopieren.'));
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(fertig, ersatz);
  else ersatz();
}

// Ersatz für Browser ohne Zugriff auf die Zwischenablage, z. B. unter file://
function kopierenMitAuswahl() {
  const feld = el.dialog.querySelector('textarea');
  if (!feld) return false;
  feld.focus();
  feld.select();
  try {
    return document.execCommand('copy');
  } catch (fehler) {
    return false;
  }
}

function csvHerunterladen() {
  const monat = Z.ui.dialog.monat;
  const datei = 'ZES_Lohn_' + monat + '.csv';
  const blob = new Blob(['﻿' + csvFuerMonat(monat)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = datei;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  const uebergabe = Z.uebergaben.find(u => u.monat === monat);
  if (uebergabe) uebergabe.datum = heute();
  else Z.uebergaben.push({ monat, datum: heute() });
  Z.ui.dialog = null;
  dialogZeichnen();
  inhaltZeichnen();
  hinweisZeigen(datei + ' heruntergeladen, ' + monatText(monat) + ' als übergeben vermerkt');
}

// Klicks

const AKTIONEN = {
  ansicht: ansichtWechseln,
  menue: () => { Z.ui.menue = !Z.ui.menue; kopfZeichnen(); },
  benutzer: benutzerWechseln,
  handy: () => { Z.ui.handy = !Z.ui.handy; Z.ui.menue = false; zeichnen(); },
  anforderungen: () => { Z.ui.anforderungen = !Z.ui.anforderungen; Z.ui.menue = false; zeichnen(); },
  zuruecksetzen: () => { starteDemo(); hinweisZeigen('Demo zurückgesetzt, Uhr auf ' + uhrzeit(DEMO_START_MINUTE)); },
  start: zeitmessungStarten,
  stopp: zeitmessungStoppen,
  wechseln: wechselnAnzeigen,
  'wechseln-ok': wechselnAusfuehren,
  'wechseln-abbrechen': () => { meinUi().wechseln = false; meinUi().auswahl = null; inhaltZeichnen(); },
  nachtragen: neueBuchungOeffnen,
  bearbeiten: buchungBearbeiten,
  speichern: buchungSpeichern,
  loeschen: buchungLoeschen,
  'dialog-schliessen': dialogSchliessen,
  'woche-zurueck': () => { meinUi().woche = plusTage(meinUi().woche, -7); meinUi().offenerTag = null; inhaltZeichnen(); },
  'woche-vor': () => { meinUi().woche = plusTage(meinUi().woche, 7); meinUi().offenerTag = null; inhaltZeichnen(); },
  tag: datum => {
    const ui = meinUi();
    ui.offenerTag = ui.offenerTag === datum ? null : datum;
    inhaltZeichnen();
    if (ui.offenerTag) detailsZeigen();
  },
  'tag-schliessen': () => { meinUi().offenerTag = null; inhaltZeichnen(); },
  'tag-zeigen': datum => wocheZeigen(datum, true),
  'woche-zeigen': montag => wocheZeigen(montag, false),
  'kalender-zurueck': () => { meinUi().kalender = plusMonate(meinUi().kalender, -1); inhaltZeichnen(); },
  'kalender-vor': () => { meinUi().kalender = plusMonate(meinUi().kalender, 1); inhaltZeichnen(); },
  antrag: antragEinreichen,
  zurueckziehen: antragZurueckziehen,
  bewilligen: id => antragEntscheiden(id, 'bewilligt'),
  ablehnen: id => antragEntscheiden(id, 'abgelehnt'),
  visieren: monatVisieren,
  projekt: nr => { meinUi().projekt = nr; inhaltZeichnen(); },
  'projekt-erfassen': projektErfassen,
  csv: () => dialogOeffnen({ art: 'csv', monat: Z.ui.pbMonat }),
  'csv-kopieren': csvKopieren,
  'csv-herunterladen': csvHerunterladen
};

function klick(ereignis) {
  const ziel = ereignis.target;
  if (Z.ui.menue && !ziel.closest('.benutzer')) {
    Z.ui.menue = false;
    kopfZeichnen();
  }
  // Ein Klick neben den Dialog schliesst ihn, aber nicht nach einem Ziehen aus dem Dialog heraus.
  if (ziel.classList.contains('dialog-hintergrund')) {
    if (zeigerZiel === ziel) dialogSchliessen();
    return;
  }
  const knopfElement = ziel.closest('[data-aktion]');
  if (!knopfElement || knopfElement.disabled) return;
  const aktion = AKTIONEN[knopfElement.dataset.aktion];
  if (aktion) aktion(knopfElement.dataset.wert);
}

// Eingaben

const FELDER = {
  zm: (name, wert) => { meinUi().auswahl = { ...aktuelleAuswahl(Z.ui.benutzer), [name]: wert }; },
  dlg: (name, wert) => { Z.ui.dialog.werte[name] = wert; dialogPruefungZeichnen(); },
  antrag: (name, wert) => { meinUi().antrag[name] = wert; antragPruefungZeichnen(); },
  np: (name, wert) => { Z.ui.neuesProjekt[name] = wert; },
  monat: wert => { meinUi().monat = wert; inhaltZeichnen(); },
  pbMonat: wert => { Z.ui.pbMonat = wert; inhaltZeichnen(); }
};

// Nur das Ereignis «input»: «change» käme beim Verlassen eines Feldes und würde
// einen Knopf neu zeichnen, während er gerade angeklickt wird.
function eingabe(ereignis) {
  const feldName = ereignis.target.dataset && ereignis.target.dataset.feld;
  if (!feldName) return;
  const [bereich, name] = feldName.split('.');
  const wert = ereignis.target.value;
  if (name === undefined) FELDER[bereich](wert);
  else FELDER[bereich](name, wert);
}

// Tastatur

function eingabeFokussiert() {
  const aktiv = document.activeElement;
  return Boolean(aktiv && (aktiv.matches('input, select, textarea') || aktiv.isContentEditable));
}

function taste(ereignis) {
  if (ereignis.key === 'Escape') {
    if (Z.ui.dialog) dialogSchliessen();
    else if (Z.ui.menue) { Z.ui.menue = false; kopfZeichnen(); }
    return;
  }
  if (ereignis.key === 'Tab' && Z.ui.dialog) {
    fokusImDialogHalten(ereignis);
    return;
  }
  if (ereignis.ctrlKey || ereignis.metaKey || ereignis.altKey || Z.ui.dialog || eingabeFokussiert()) return;
  const benutzer = BENUTZER.find(b => b.taste === ereignis.key);
  if (benutzer) {
    ereignis.preventDefault();
    benutzerWechseln(benutzer.person);
  }
}

function fokusImDialogHalten(ereignis) {
  const elemente = [...el.dialog.querySelectorAll('input, select, textarea, button:not([disabled])')];
  if (!elemente.length) return;
  const erstes = elemente[0];
  const letztes = elemente[elemente.length - 1];
  const aktiv = document.activeElement;
  if (!el.dialog.contains(aktiv)) {
    ereignis.preventDefault();
    erstes.focus();
  } else if (ereignis.shiftKey && aktiv === erstes) {
    ereignis.preventDefault();
    letztes.focus();
  } else if (!ereignis.shiftKey && aktiv === letztes) {
    ereignis.preventDefault();
    erstes.focus();
  }
}

// Uhr: die Laufzeit jede Sekunde, alles andere einmal pro Minute

function eingabeImInhalt() {
  const aktiv = document.activeElement;
  return Boolean(aktiv && el.inhalt.contains(aktiv) && aktiv.matches('input, select, textarea'));
}

function tick() {
  for (const anzeige of document.querySelectorAll('[data-live="laufzeit"]')) {
    anzeige.textContent = laufzeitText(anzeige.dataset.person);
  }
  const minute = Math.floor(demoSekunden() / 60);
  if (minute === letzteMinute) return;
  letzteMinute = minute;
  for (const anzeige of document.querySelectorAll('[data-live="uhrzeit"]')) anzeige.textContent = uhrzeit(jetztMinute());
  if (!eingabeImInhalt()) inhaltZeichnen();
  if (Z.ui.dialog && Z.ui.dialog.art === 'buchung') dialogPruefungZeichnen();
}

// Start

function starteDemo() {
  uhrStellen(DEMO_START_DATUM, DEMO_START_MINUTE);
  Z = erzeugeDemodaten();
  indexAufbauen();
  kalibrieren();
  Z.ui = startUi();
  letzteMinute = Math.floor(demoSekunden() / 60);
  zeichnen();
}

function elementeHolen() {
  el.app = document.getElementById('app');
  el.kopf = document.getElementById('kopf');
  el.inhalt = document.getElementById('inhalt');
  el.tabs = document.getElementById('tabs');
  el.dialog = document.getElementById('dialog');
  el.hinweis = document.getElementById('hinweis');
  el.desktopKnopf = document.getElementById('desktop-knopf');
}

function ereignisseVerbinden() {
  document.addEventListener('pointerdown', ereignis => { zeigerZiel = ereignis.target; });
  document.addEventListener('click', klick);
  document.addEventListener('input', eingabe);
  document.addEventListener('keydown', taste);
}

elementeHolen();
ereignisseVerbinden();
starteDemo();
setInterval(tick, 250);
