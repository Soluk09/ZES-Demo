// Eine Render-Funktion pro Ansicht. Jede liefert HTML als Text.
// Texte aus Daten und Eingaben laufen immer durch esc(), bevor sie ins HTML kommen.

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  haken: '<path d="M20 6 9 17l-5-5"/>',
  warnung: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  stift: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  handy: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  schloss: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  links: '<path d="m15 18-6-6 6-6"/>',
  rechts: '<path d="m9 18 6-6-6-6"/>',
  unten: '<path d="m6 9 6 6 6-6"/>',
  schliessen: '<path d="M18 6 6 18M6 6l12 12"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  dokumentHaken: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  ordner: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  raster: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  balken: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-8"/>',
  tabelle: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  kalenderX: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M10 14l4 4M14 14l-4 4"/>',
  datenbank: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  bildschirm: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'
};

// Logo: drei Reihen Blöcke, je 6 px hoch mit 2 px Abstand; ein Block nur mit Rahmen
const LOGO = '<svg class="logo" width="32" height="22" viewBox="0 0 32 22" aria-hidden="true">'
  + '<rect width="13" height="6" fill="#FFFFFF"/><rect x="15" width="9" height="6" fill="#5B9BC6"/>'
  + '<rect x="26" width="6" height="6" fill="#8D99A6"/>'
  + '<rect y="8" width="7" height="6" fill="#FFFFFF"/><rect x="9" y="8" width="16" height="6" fill="#5B9BC6"/>'
  + '<rect x="27.5" y="8.5" width="4" height="5" fill="none" stroke="#8D99A6"/>'
  + '<rect y="16" width="18" height="6" fill="#FFFFFF"/><rect x="20" y="16" width="12" height="6" fill="#8D99A6"/></svg>';

const ANSICHTEN = {
  heute: { titel: 'Heute', icon: 'uhr', zeichnen: ansichtHeute },
  woche: { titel: 'Woche', icon: 'kalender', zeichnen: ansichtWoche },
  abwesenheiten: { titel: 'Abwesenheiten', icon: 'sonne', zeichnen: ansichtAbwesenheiten },
  monat: { titel: 'Monat', icon: 'dokumentHaken', zeichnen: ansichtMonat },
  projekte: { titel: 'Projekte', icon: 'ordner', zeichnen: ansichtProjekte },
  uebersicht: { titel: 'Übersicht', icon: 'raster', zeichnen: ansichtUebersicht },
  auslastung: { titel: 'Auslastung', icon: 'balken', zeichnen: ansichtAuslastung },
  monatsauswertung: { titel: 'Monatsauswertung', icon: 'tabelle', zeichnen: ansichtMonatsauswertung },
  absenzen: { titel: 'Absenzen', icon: 'kalenderX', zeichnen: ansichtAbsenzen },
  stammdaten: { titel: 'Stammdaten', icon: 'datenbank', zeichnen: ansichtStammdaten }
};

const CHIP_KLASSEN = {
  bewilligt: 'chip-blau', erfasst: 'chip-blau', visiert: 'chip-blau', plan: 'chip-blau',
  beantragt: 'chip-grau', offen: 'chip-grau', gestartet: 'chip-grau',
  abgelehnt: 'chip-warn', kritisch: 'chip-warn', ueberschritten: 'chip-rot'
};

const ERSTER_AUSWERTUNGSMONAT = plusMonate(monatVon(DATEN_AB), 1);
const KALENDER_VON = monatVon(ANTRAG_FRUEHESTENS);
const KALENDER_BIS = monatVon(ANTRAG_SPAETESTENS);

// Bausteine

function icon(name, klasse) {
  return '<svg class="icon' + (klasse ? ' ' + klasse : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
    + ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
}

function anf(codes) {
  return (codes || []).map(code => '<span class="anf">' + code + '</span>').join('');
}

function knopf(inhalt, aktion, optionen = {}) {
  const { wert, klasse, gesperrt, label } = optionen;
  let html = '<button type="button" class="knopf' + (klasse ? ' ' + klasse : '') + '" data-aktion="' + aktion + '"';
  if (wert !== undefined) html += ' data-wert="' + esc(wert) + '"';
  if (label) html += ' aria-label="' + esc(label) + '" title="' + esc(label) + '"';
  if (gesperrt) html += ' disabled';
  return html + '>' + inhalt + '</button>';
}

function iconKnopf(name, aktion, label, optionen = {}) {
  return knopf(icon(name), aktion, { ...optionen, label, klasse: 'knopf-icon' + (optionen.klasse ? ' ' + optionen.klasse : '') });
}

function seitenKopf(titel, untertitel, rechts) {
  return '<div class="seitenkopf"><div><h1>' + titel + '</h1><p class="untertitel">' + untertitel + '</p></div>'
    + (rechts ? '<div class="seitenkopf-rechts">' + rechts + '</div>' : '') + '</div>';
}

function box(titel, inhalt, optionen = {}) {
  const { rechts = '', klasse = '', codes, linie } = optionen;
  return '<section class="box' + (klasse ? ' ' + klasse : '') + '">'
    + '<div class="box-kopf' + (linie ? ' mit-linie' : '') + '"><h2>' + titel + anf(codes) + '</h2>' + rechts + '</div>'
    + inhalt + '</section>';
}

function kachel(label, wert, unten, optionen = {}) {
  return '<div class="kachel' + (optionen.warn ? ' kachel-warn' : '') + '">'
    + '<div class="kachel-label">' + label + anf(optionen.codes) + '</div>'
    + '<div class="kachel-wert">' + wert + '</div>'
    + '<div class="kachel-unten">' + unten + '</div></div>';
}

function kacheln(liste) {
  return '<div class="kacheln kacheln-' + liste.length + '">' + liste.join('') + '</div>';
}

function punkt(farbe) {
  return '<span class="punkt" style="background:' + esc(farbe) + '"></span>';
}

function projektName(projekt) {
  return '<span class="projekt-name">' + punkt(projekt.farbe) + esc(projekt.nr + ' ' + projekt.name) + '</span>';
}

function chip(text, schluessel) {
  return '<span class="chip ' + CHIP_KLASSEN[schluessel || text] + '">' + esc(text) + '</span>';
}

function balken(anteil, klasse, farbe) {
  const breite = Math.max(0, Math.min(1, anteil)) * 100;
  const stil = 'width:' + breite.toFixed(1) + '%' + (farbe ? ';background:' + esc(farbe) : '');
  return '<div class="balken' + (klasse ? ' ' + klasse : '') + '"><div class="balken-fuellung" style="' + stil + '"></div></div>';
}

function feld(label, steuerung, klasse) {
  return '<label class="feld' + (klasse ? ' ' + klasse : '') + '"><span>' + label + '</span>' + steuerung + '</label>';
}

function auswahlFeld(name, optionen, wert, zusatz) {
  const liste = optionen.map(o => '<option value="' + esc(o.wert) + '"' + (o.wert === wert ? ' selected' : '') + '>'
    + esc(o.text) + '</option>').join('');
  return '<select data-feld="' + name + '"' + (zusatz || '') + '>' + liste + '</select>';
}

function textOptionen(liste) {
  return liste.map(text => ({ wert: text, text }));
}

function projektOptionen() {
  return Z.projekte.map(p => ({ wert: p.nr, text: p.nr + ' ' + p.name }));
}

function monatsOptionen() {
  const liste = [];
  for (let monat = ERSTER_AUSWERTUNGSMONAT; monat <= monatVon(heute()); monat = plusMonate(monat, 1)) {
    liste.push({ wert: monat, text: monatText(monat) });
  }
  return liste;
}

function liveUhrzeit() {
  return '<span data-live="uhrzeit">' + uhrzeit(jetztMinute()) + '</span>';
}

function leerZelle() {
  return '<td class="zahl leer">-</td>';
}

function handySymbol() {
  return '<span class="handy" title="mobil erfasst">' + icon('handy', 'icon-klein') + '</span>';
}

function tabelle(kopf, zeilen, klasse, scroll) {
  return '<div class="tabelle-rahmen"' + (scroll ? ' data-scroll="' + scroll + '"' : '') + '>'
    + '<table class="tabelle' + (klasse ? ' ' + klasse : '') + '">'
    + (kopf ? '<thead><tr>' + kopf + '</tr></thead>' : '') + '<tbody>' + zeilen + '</tbody></table></div>';
}

function warnMeldung(hinweis, fett) {
  const text = fett ? '<strong>' + esc(hinweis.text) + '</strong>' : esc(hinweis.text);
  return '<div class="meldung">' + icon('warnung') + '<span>' + text
    + ' <span class="artikel">ArG Art. ' + hinweis.artikel + '</span></span></div>';
}

function allesOk(text) {
  return '<p class="alles-ok">' + icon('haken') + text + '</p>';
}

function knopfNachtragen() {
  return knopf(icon('plus') + 'Zeit nachtragen', 'nachtragen');
}

// Menüleiste, Benutzermenü und Tab-Leiste

function aktiverBenutzer() {
  return BENUTZER.find(b => b.person === Z.ui.benutzer);
}

function avatar(personId) {
  const person = personMit(personId);
  return '<span class="avatar">' + esc(person.vorname[0] + person.nachname[0]) + '</span>';
}

function kopfHtml() {
  const benutzer = aktiverBenutzer();
  const ansicht = aktuelleAnsicht();
  const links = benutzer.ansichten.map(name => {
    const aktiv = name === ansicht;
    return '<button type="button" class="nav-link' + (aktiv ? ' aktiv' : '') + '"' + (aktiv ? ' aria-current="page"' : '')
      + ' data-aktion="ansicht" data-wert="' + name + '">' + ANSICHTEN[name].titel + '</button>';
  }).join('');
  return '<div class="marke">' + LOGO + '<span class="marke-name">ZES</span><span class="marke-demo">Demo</span></div>'
    + '<nav class="navigation" aria-label="Ansichten">' + links + '</nav>'
    + '<div class="benutzer">'
    + '<button type="button" class="benutzer-knopf" data-aktion="menue" aria-haspopup="true" aria-expanded="' + Z.ui.menue + '">'
    + avatar(benutzer.person)
    + '<span class="benutzer-text"><span class="benutzer-name">' + esc(vollerName(benutzer.person)) + '</span>'
    + '<span class="benutzer-rolle">' + esc(benutzer.rolle) + '</span></span>' + icon('unten', 'icon-klein') + '</button>'
    + (Z.ui.menue ? benutzerMenue() : '') + '</div>';
}

function benutzerMenue() {
  const benutzer = BENUTZER.map(b => '<button type="button" class="menue-benutzer' + (b.person === Z.ui.benutzer ? ' aktiv' : '') + '"'
    + ' data-aktion="benutzer" data-wert="' + b.person + '">' + avatar(b.person)
    + '<span class="menue-text"><span>' + esc(vollerName(b.person)) + '</span><small>' + esc(b.rolle) + '</small></span>'
    + '<span class="menue-taste">' + b.taste + '</span></button>').join('');
  const handy = Z.ui.handy ? icon('bildschirm') + 'Desktop-Ansicht' : icon('handy') + 'Handy-Ansicht';
  const anforderungen = Z.ui.anforderungen ? 'Anforderungen ausblenden' : 'Anforderungen einblenden';
  return '<div class="menue">'
    + '<div class="menue-titel">Angemeldet als</div>' + benutzer
    + '<div class="menue-linie"></div>'
    + '<button type="button" class="menue-eintrag nur-gross" data-aktion="handy">' + handy + '</button>'
    + '<button type="button" class="menue-eintrag" data-aktion="anforderungen">' + icon('dokumentHaken') + anforderungen + '</button>'
    + '<button type="button" class="menue-eintrag" data-aktion="zuruecksetzen">' + icon('uhr') + 'Demo zurücksetzen</button>'
    + '<p class="menue-hinweis">Tasten 1 bis 4 wechseln den Benutzer.</p></div>';
}

function tabsHtml() {
  const ansicht = aktuelleAnsicht();
  return aktiverBenutzer().ansichten.map(name => '<button type="button" class="tab' + (name === ansicht ? ' aktiv' : '') + '"'
    + ' data-aktion="ansicht" data-wert="' + name + '">' + icon(ANSICHTEN[name].icon)
    + '<span>' + ANSICHTEN[name].titel + '</span></button>').join('');
}

// Heute

function ansichtHeute() {
  const personId = Z.ui.benutzer;
  const tag = heute();
  return seitenKopf('Heute', esc(datumText(tag)) + ', ' + liveUhrzeit() + ' Uhr', knopfNachtragen())
    + zeitmessung(personId)
    + '<div class="raster raster-heute">' + tagesbilanz(personId, tag) + buchungenBox(personId, tag) + '</div>'
    + saldiKacheln(personId);
}

function zeitmessung(personId) {
  const laufend = laufendeBuchung(personId);
  if (!laufend) return zeitmessungAus(personId);
  if (meinUi().wechseln) return zeitmessungWechseln(personId, laufend);
  const projekt = projektMit(laufend.projekt);
  const details = [laufend.taetigkeit, laufend.ort, laufend.bemerkung].filter(Boolean).join(', ');
  return '<section class="zeitmessung" aria-label="Zeitmessung">' + laufzeitBlock(personId, laufend)
    + '<div class="zm-mitte"><div class="zm-projekt">' + punkt(projekt.farbe) + '<span>' + esc(projekt.nr + ' ' + projekt.name) + '</span></div>'
    + '<div class="zm-details">' + esc(details) + '</div></div>'
    + '<div class="zm-knoepfe">' + knopf('Stopp', 'stopp', { klasse: 'knopf-stopp' })
    + knopf('Wechseln', 'wechseln', { klasse: 'knopf-dunkel' }) + '</div></section>';
}

function laufzeitBlock(personId, laufend) {
  const text = 'Läuft seit ' + uhrzeit(laufend.von) + (laufend.mobil ? ', gestartet auf dem Handy' : '');
  return '<div class="zm-zeit"><div class="zm-label">' + text + anf(['FA_07']) + '</div>'
    + '<div class="zm-dauer" data-live="laufzeit" data-person="' + personId + '">' + laufzeitText(personId) + '</div></div>';
}

function laufzeitText(personId) {
  const laufend = Z.laufend[personId];
  if (!laufend) return '0:00:00';
  const tage = tagNr(heute()) - tagNr(laufend.datum);
  return dauerSekunden(tage * 86400 + jetztSekunde() - laufend.von * 60);
}

function zeitmessungAus(personId) {
  const gestoppt = meinUi().gestopptUm;
  const status = gestoppt === null ? 'Keine Zeitmessung aktiv' : 'Gestoppt um ' + uhrzeit(gestoppt);
  return '<section class="zeitmessung" aria-label="Zeitmessung">'
    + '<div class="zm-zeit"><div class="zm-label">' + status + anf(['FA_07']) + '</div><div class="zm-dauer aus">0:00:00</div></div>'
    + zeitmessungFelder(personId)
    + '<div class="zm-knoepfe">' + knopf('Start', 'start', { klasse: 'knopf-primaer knopf-start' }) + '</div></section>';
}

function zeitmessungWechseln(personId, laufend) {
  return '<section class="zeitmessung" aria-label="Zeitmessung">' + laufzeitBlock(personId, laufend)
    + zeitmessungFelder(personId)
    + '<div class="zm-knoepfe">' + knopf('Wechseln', 'wechseln-ok', { klasse: 'knopf-primaer knopf-start' })
    + knopf('Abbrechen', 'wechseln-abbrechen', { klasse: 'knopf-dunkel' }) + '</div></section>';
}

function zeitmessungFelder(personId) {
  const auswahl = aktuelleAuswahl(personId);
  return '<div class="zm-felder">'
    + feld('Projekt', auswahlFeld('zm.projekt', projektOptionen(), auswahl.projekt))
    + feld('Tätigkeit', auswahlFeld('zm.taetigkeit', textOptionen(TAETIGKEITEN), auswahl.taetigkeit))
    + feld('Ort', auswahlFeld('zm.ort', textOptionen(ORTE), auswahl.ort)) + '</div>';
}

function tagesbilanz(personId, tag) {
  const soll = sollAm(personId, tag);
  const ist = istAm(personId, tag);
  const pruefung = tagesPruefung(personId, tag);
  const punkte = pruefpunkte(pruefung).map(p => '<li' + (p.ok ? '' : ' class="warn"') + '>'
    + icon(p.ok ? 'haken' : 'warnung') + '<span>' + p.text + '</span></li>').join('');
  const inhalt = '<div class="gross-wert"><span class="gross-zahl">' + dauer(ist) + '</span> h '
    + '<span class="gedaempft">von ' + dauer(soll) + ' h Soll</span></div>'
    + balken(soll ? ist / soll : 0, 'balken-tag')
    + '<ul class="pruefliste">' + punkte + '</ul>'
    + '<p class="fussnote">Prüfung nach Arbeitsgesetz, Art. 15 und 15a</p>';
  return box('Tagesbilanz', inhalt, { codes: ['FA_06'] });
}

function pruefpunkte(pruefung) {
  if (pruefung.beginn === null) return [{ ok: true, text: 'Noch keine Buchungen heute.' }];
  const noetig = pruefung.noetig ? 'nötig sind ' + pruefung.noetig + ' Min.' : 'noch keine nötig';
  const punkte = [{ ok: pruefung.pause >= pruefung.noetig, text: 'Pausen ' + pruefung.pause + ' Min., ' + noetig }];
  if (pruefung.vorher) {
    punkte.push({
      ok: pruefung.ruhezeit >= 11 * 60,
      text: 'Ruhezeit ' + dauer(pruefung.ruhezeit) + ' h seit ' + tagKurz(pruefung.vorher.datum) + ' '
        + uhrzeit(pruefung.vorher.minute) + ', mind. 11 h'
    });
  } else {
    punkte.push({ ok: true, text: 'Ruhezeit eingehalten, mind. 11 h' });
  }
  const rahmen = pruefung.ende - pruefung.beginn;
  const rahmenText = rahmen > 14 * 60 ? 'Tagesrahmen ' + dauer(rahmen) + ' h, max. 14 h' : 'Tagesrahmen max. 14 h';
  punkte.push({ ok: rahmen <= 14 * 60, text: 'Arbeitsbeginn ' + uhrzeit(pruefung.beginn) + ', ' + rahmenText });
  return punkte;
}

function buchungenBox(personId, tag) {
  const liste = buchungenAm(personId, tag);
  const rechts = '<span class="box-info">' + mehrzahl(liste.length, 'Eintrag', 'Einträge') + '</span>';
  const inhalt = liste.length ? zeitleiste(liste, tag) + buchungsTabelle(liste, true) : '<p class="gedaempft">Noch keine Buchungen heute.</p>';
  return box('Buchungen', inhalt, { rechts, codes: ['FA_01'] });
}

// Zeitleiste 07 bis 18 Uhr; Buchungen ausserhalb erweitern den Bereich.
function zeitleiste(liste, tag) {
  const jetzt = tag === heute() ? jetztMinute() : null;
  let start = 7 * 60;
  let ende = 18 * 60;
  for (const b of liste) {
    start = Math.min(start, Math.floor(b.von / 60) * 60);
    ende = Math.max(ende, Math.ceil(b.bis / 60) * 60);
  }
  if (jetzt !== null) ende = Math.max(ende, Math.ceil((jetzt + 1) / 60) * 60);
  const spanne = ende - start;
  const position = minute => ((minute - start) / spanne * 100).toFixed(3) + '%';
  const balkenHtml = liste.map(b => {
    const projekt = projektMit(b.projekt);
    const breite = ((b.bis - b.von) / spanne * 100).toFixed(3);
    const stil = 'left:' + position(b.von) + ';width:calc(' + breite + '% - 1px);background-color:' + esc(projekt.farbe)
      + ';color:' + textFarbeAuf(projekt.farbe);
    const titel = laufendText(b) + ', ' + projekt.nr + ' ' + b.taetigkeit;
    return '<div class="zl-balken' + (b.laeuft ? ' laeuft' : '') + '" style="' + stil + '" title="' + esc(titel) + '">'
      + esc(projekt.nr) + '</div>';
  }).join('');
  const linie = jetzt === null ? '' : '<div class="zl-jetzt" style="left:' + position(jetzt) + '"><span>' + uhrzeit(jetzt) + '</span></div>';
  let stunden = '';
  for (let stunde = start / 60; stunde <= ende / 60; stunde++) {
    stunden += '<span style="left:' + position(stunde * 60) + '">' + zweistellig(stunde % 24) + '</span>';
  }
  return '<div class="zeitleiste">'
    + '<div class="zl-spur">' + balkenHtml + linie + '</div><div class="zl-stunden">' + stunden + '</div></div>';
}

function buchungsTabelle(liste, mitKopf) {
  const kopf = mitKopf ? '<th>Zeit</th><th>Projekt</th><th class="breit">Tätigkeit</th><th class="breit">Ort</th>'
    + '<th class="zahl">Dauer</th><th class="aktion"><span class="unsichtbar">Bearbeiten</span></th>' : '';
  const zeilen = liste.map(b => {
    const projekt = projektMit(b.projekt);
    const bemerkung = b.bemerkung ? '<div class="bemerkung">' + esc(b.bemerkung) + '</div>' : '';
    const bearbeiten = b.laeuft ? '' : iconKnopf('stift', 'bearbeiten', 'Buchung bearbeiten', { wert: b.id });
    return '<tr' + (b.laeuft ? ' class="zeile-laeuft"' : '') + '>'
      + '<td class="nowrap">' + laufendText(b) + '</td>'
      + '<td>' + projektName(projekt) + '<div class="klein schmal">' + esc(b.taetigkeit) + '</div></td>'
      + '<td class="breit">' + esc(b.taetigkeit) + bemerkung + '</td>'
      + '<td class="breit nowrap">' + esc(b.ort) + (b.mobil ? ' ' + handySymbol() : '') + '</td>'
      + '<td class="zahl"><strong>' + dauer(b.bis - b.von) + '</strong></td>'
      + '<td class="aktion">' + bearbeiten + '</td></tr>';
  }).join('');
  return tabelle(kopf, zeilen, 'tabelle-buchungen');
}

function saldiKacheln(personId) {
  const konto = ferienKonto(personId);
  const jahr = heute().slice(0, 4);
  return kacheln([
    kachel('Gleitzeitsaldo', saldoText(gleitzeitGestern(personId)) + ' h', 'Stand gestern Abend', { codes: ['FA_10'] }),
    kachel('Ferien ' + jahr, mehrzahl(konto.rest, 'Tag', 'Tage'), 'Rest von ' + konto.anspruch + ', ' + konto.bezogen + ' bezogen'),
    kachel('Überzeit ' + jahr, dauer(ueberzeitJahr(personId)) + ' h', 'höchstens 170 h pro Jahr')
  ]);
}

// Woche

function ansichtWoche() {
  const personId = Z.ui.benutzer;
  const ui = meinUi();
  const montag = ui.woche;
  const daten = wochenDaten(personId, montag);
  const hinweise = hinweiseFuer(personId, montag, plusTage(montag, 6));
  const untertitel = 'KW ' + kalenderwoche(montag) + ', ' + datumKurz(montag) + ' bis ' + datumKurzJahr(plusTage(montag, 4));
  const rechts = iconKnopf('links', 'woche-zurueck', 'Vorherige Woche', { klasse: 'knopf-rahmen', gesperrt: montag <= erstesMontag() })
    + iconKnopf('rechts', 'woche-vor', 'Nächste Woche', { klasse: 'knopf-rahmen', gesperrt: montag >= letztesMontag() })
    + knopfNachtragen();
  return seitenKopf('Woche', untertitel, rechts)
    + wochenKacheln(personId, daten, hinweise)
    + wochenrapport(daten)
    + tagesdetails(personId, ui.offenerTag, montag)
    + '<div class="raster raster-7-5">' + hinweisBox(hinweise, ['FA_06']) + verteilungBox(daten.tage) + '</div>';
}

function erstesMontag() {
  return montagDerWoche(DATEN_AB);
}

function letztesMontag() {
  return plusTage(montagDerWoche(heute()), 7);
}

function wochenDaten(personId, montag) {
  const tagHeute = heute();
  const zeilen = new Map();
  const tage = [];
  for (let i = 0; i < 7; i++) {
    const datum = plusTage(montag, i);
    const liste = buchungenAm(personId, datum);
    if (i >= 5 && !liste.length) continue;
    for (const b of liste) zeileErgaenzen(zeilen, b);
    const gutschrift = gutschriftAm(personId, datum);
    tage.push({
      datum, liste, gutschrift,
      soll: sollAm(personId, datum),
      ist: summeDauer(liste) + gutschrift,
      abwesenheit: gutschrift ? abwesenheitAm(personId, datum) : null,
      pruefung: datum <= tagHeute ? tagesPruefung(personId, datum) : null,
      vergangen: datum < tagHeute,
      istHeute: datum === tagHeute
    });
  }
  const reihenfolge = nr => Z.projekte.findIndex(p => p.nr === nr);
  const sortiert = [...zeilen.values()].sort((a, b) => reihenfolge(a.projekt) - reihenfolge(b.projekt) || a.nr - b.nr);
  return { tage, zeilen: sortiert };
}

// Eine Zeile pro Projekt und Tätigkeit, in der Reihenfolge des ersten Auftretens
function zeileErgaenzen(zeilen, buchung) {
  const schluessel = buchung.projekt + '|' + buchung.taetigkeit;
  if (!zeilen.has(schluessel)) {
    zeilen.set(schluessel, { projekt: buchung.projekt, taetigkeit: buchung.taetigkeit, nr: zeilen.size, zellen: {}, total: 0 });
  }
  const zeile = zeilen.get(schluessel);
  const zelle = zeile.zellen[buchung.datum] || (zeile.zellen[buchung.datum] = { minuten: 0, mobil: false });
  zelle.minuten += buchung.bis - buchung.von;
  zelle.mobil = zelle.mobil || Boolean(buchung.mobil);
  zeile.total += buchung.bis - buchung.von;
}

function wochenKacheln(personId, daten, hinweise) {
  const ist = daten.tage.reduce((s, t) => s + t.ist, 0);
  const soll = daten.tage.reduce((s, t) => s + t.soll, 0);
  const saldo = daten.tage.filter(t => t.vergangen).reduce((s, t) => s + t.ist - t.soll, 0);
  const heuteTag = daten.tage.find(t => t.istHeute);
  const erfasst = 'von ' + dauer(soll) + ' h' + (heuteTag ? ', ' + wochentagName(heuteTag.datum) + ' läuft' : '');
  return kacheln([
    kachel('Erfasst', dauer(ist) + ' h', erfasst),
    kachel('Saldo Woche', saldoText(saldo) + ' h', 'abgeschlossene Tage'),
    kachel('Gleitzeitsaldo', saldoText(gleitzeitGestern(personId)) + ' h', 'Stand gestern Abend'),
    kachel('Hinweise Arbeitsgesetz', String(hinweise.length), hinweise.length ? 'bitte prüfen' : 'keine Verstösse',
      { warn: hinweise.length > 0 })
  ]);
}

function wochenrapport(daten) {
  const offen = meinUi().offenerTag;
  const kopf = '<th>Projekt / Tätigkeit</th>' + daten.tage.map(t => tagKopf(t, offen)).join('') + '<th class="zahl spalte-total">Total</th>';
  const zeilen = daten.zeilen.map(z => rapportZeile(z, daten.tage)).join('') + abwesenheitsZeile(daten.tage);
  const leer = '<tr><td colspan="' + (daten.tage.length + 2) + '" class="gedaempft">Keine Buchungen in dieser Woche.</td></tr>';
  const html = '<div class="tabelle-rahmen" data-scroll="rapport"><table class="tabelle tabelle-rapport">'
    + '<thead><tr>' + kopf + '</tr></thead><tbody>' + (zeilen || leer) + '</tbody>'
    + '<tfoot>' + rapportFuss(daten.tage) + '</tfoot></table></div>';
  return box('Wochenrapport', html, { rechts: '<span class="box-info">Tag anklicken für Details</span>', codes: ['FA_01', 'FA_04'] });
}

function tagKopf(tag, offenerTag) {
  const warn = Boolean(tag.pruefung && tag.pruefung.hinweise.length);
  const offen = tag.datum === offenerTag;
  return '<th class="zahl spalte-tag"><button type="button" class="tag-knopf' + (warn ? ' warn' : '') + (offen ? ' aktiv' : '') + '"'
    + ' data-aktion="tag" data-wert="' + tag.datum + '" aria-pressed="' + offen + '">'
    + (warn ? icon('warnung', 'icon-klein') : '')
    + '<span class="breit">' + tagKurz(tag.datum) + '</span><span class="schmal">' + WOCHENTAGE_KURZ[wochentag(tag.datum)] + '</span>'
    + '</button></th>';
}

function rapportZeile(zeile, tage) {
  const projekt = projektMit(zeile.projekt);
  const zellen = tage.map(t => {
    const zelle = zeile.zellen[t.datum];
    if (!zelle) return leerZelle();
    return '<td class="zahl">' + (zelle.mobil ? handySymbol() + ' ' : '') + dauer(zelle.minuten) + '</td>';
  }).join('');
  return '<tr><td>' + rapportLabel(projekt, zeile.taetigkeit) + '</td>' + zellen + '<td class="zahl total">' + dauer(zeile.total) + '</td></tr>';
}

function rapportLabel(projekt, taetigkeit) {
  return '<div class="rapport-label">' + punkt(projekt.farbe) + '<div><span class="projekt-nr">' + esc(projekt.nr) + '</span>'
    + '<span class="breit"> ' + esc(projekt.name) + '</span><div class="bemerkung">' + esc(taetigkeit) + '</div></div></div>';
}

function abwesenheitsZeile(tage) {
  const mitGutschrift = tage.filter(t => t.gutschrift > 0);
  if (!mitGutschrift.length) return '';
  const arten = [...new Set(mitGutschrift.map(t => t.abwesenheit.art))].join(', ');
  const zellen = tage.map(t => t.gutschrift ? '<td class="zahl">' + dauer(t.gutschrift) + '</td>' : leerZelle()).join('');
  const total = mitGutschrift.reduce((s, t) => s + t.gutschrift, 0);
  return '<tr><td><div class="rapport-label"><span class="punkt punkt-leer"></span><div>Abwesenheit'
    + '<div class="bemerkung">' + esc(arten) + '</div></div></div></td>' + zellen + '<td class="zahl total">' + dauer(total) + '</td></tr>';
}

function rapportFuss(tage) {
  const summe = name => tage.reduce((s, t) => s + t[name], 0);
  const saldo = tage.filter(t => t.vergangen).reduce((s, t) => s + t.ist - t.soll, 0);
  const zellen = funktion => tage.map(funktion).join('');
  return '<tr class="fuss-total"><td>Total</td>' + zellen(t => '<td class="zahl">' + (t.ist ? dauer(t.ist) : '-') + '</td>')
    + '<td class="zahl">' + dauer(summe('ist')) + '</td></tr>'
    + '<tr class="fuss-gedaempft"><td>Soll</td>' + zellen(t => '<td class="zahl">' + (t.soll ? dauer(t.soll) : '-') + '</td>')
    + '<td class="zahl">' + dauer(summe('soll')) + '</td></tr>'
    + '<tr><td class="fuss-label">Differenz</td>' + zellen(differenzZelle) + '<td class="zahl total">' + saldoText(saldo) + '</td></tr>'
    + '<tr><td class="fuss-label">Pausen</td>' + zellen(pausenZelle) + '<td></td></tr>';
}

function differenzZelle(tag) {
  if (tag.istHeute) return '<td class="zahl gedaempft">läuft</td>';
  if (!tag.vergangen) return '<td></td>';
  if (!tag.soll && !tag.ist) return leerZelle();
  return '<td class="zahl">' + saldoText(tag.ist - tag.soll) + '</td>';
}

function pausenZelle(tag) {
  if (!tag.pruefung) return '<td></td>';
  if (!tag.liste.length) return leerZelle();
  const verstoss = tag.pruefung.hinweise.some(h => h.artikel === '15');
  return '<td class="zahl' + (verstoss ? ' zelle-warn' : '') + '">' + tag.pruefung.pause + ' Min.</td>';
}

function tagesdetails(personId, datum, montag) {
  if (!datum || datum < montag || datum > plusTage(montag, 6)) return '';
  const titel = wochentagName(datum) + ', ' + datumLang(datum);
  const rechts = iconKnopf('schliessen', 'tag-schliessen', 'Details schliessen');
  return box(titel, tagesdetailInhalt(personId, datum), { rechts, klasse: 'tagesdetails' });
}

function tagesdetailInhalt(personId, datum) {
  const liste = buchungenAm(personId, datum);
  if (!liste.length) {
    const abwesenheit = abwesenheitAm(personId, datum);
    let text = 'Keine Buchungen an diesem Tag.';
    if (abwesenheit) text = 'Abwesend: ' + abwesenheit.art + '.';
    else if (feiertag(datum)) text = 'Feiertag: ' + feiertag(datum) + '.';
    return '<p class="gedaempft">' + esc(text) + '</p>';
  }
  const pruefung = tagesPruefung(personId, datum);
  return zeitleiste(liste, datum) + buchungsTabelle(liste, false)
    + '<p class="pausen-text">' + pausenText(pruefung) + '</p>'
    + pruefung.hinweise.map(h => warnMeldung(h, true)).join('');
}

function pausenText(pruefung) {
  const pausen = pruefung.pausen.map(p => zeitbereich(p.von, p.bis) + ' (' + (p.bis - p.von) + ' Min.)');
  return (pausen.length ? 'Pausen: ' + pausen.join(', ') + '.' : 'Keine Pausen.') + ' Gearbeitet ' + dauer(pruefung.arbeit) + ' h.';
}

function hinweisBox(hinweise, codes) {
  const inhalt = hinweise.length
    ? '<ul class="hinweisliste">' + hinweise.map(hinweisEintrag).join('') + '</ul>'
    : allesOk('Keine Hinweise.');
  return box('Hinweise Arbeitsgesetz', inhalt, { codes });
}

function hinweisEintrag(hinweis) {
  const ziel = hinweis.datum
    ? '<button type="button" class="link" data-aktion="tag-zeigen" data-wert="' + hinweis.datum + '">'
      + wochentagName(hinweis.datum) + ', ' + datumKurz(hinweis.datum) + '</button>'
    : '<button type="button" class="link" data-aktion="woche-zeigen" data-wert="' + hinweis.woche + '">KW '
      + kalenderwoche(hinweis.woche) + '</button>';
  return '<li>' + icon('warnung') + '<span>' + ziel + ' ' + esc(hinweis.text)
    + ' <span class="artikel">ArG Art. ' + hinweis.artikel + '</span></span></li>';
}

function verteilungBox(tage) {
  const summen = new Map();
  for (const t of tage) {
    for (const b of t.liste) summen.set(b.projekt, (summen.get(b.projekt) || 0) + b.bis - b.von);
  }
  const total = [...summen.values()].reduce((s, m) => s + m, 0);
  const zeilen = [...summen.entries()].sort((a, b) => b[1] - a[1]).map(([nr, minuten]) => {
    const projekt = projektMit(nr);
    return '<div class="verteilung-zeile"><span>' + punkt(projekt.farbe) + esc(projekt.nr) + '</span>'
      + balken(minuten / total, '', projekt.farbe) + '<span class="zahl">' + dauer(minuten) + '</span></div>';
  }).join('');
  const inhalt = zeilen ? '<div class="verteilung">' + zeilen + '</div>' : '<p class="gedaempft">Keine Buchungen in dieser Woche.</p>';
  return box('Verteilung nach Projekt', inhalt);
}

// Abwesenheiten

function ansichtAbwesenheiten() {
  const personId = Z.ui.benutzer;
  const ui = meinUi();
  return seitenKopf('Abwesenheiten', 'Ferien, Militär, Weiterbildung, Krankheit')
    + '<div class="raster raster-7-5">'
    + '<div class="spalte">' + ferienkontoBox(personId) + kalenderBox(personId, ui.kalender) + '</div>'
    + '<div class="spalte">' + antragBox(personId, ui.antrag) + '</div></div>'
    + meineAbwesenheitenBox(personId);
}

function ferienkontoBox(personId) {
  const konto = ferienKonto(personId);
  const teile = [['bezogen', konto.bezogen], ['geplant', konto.geplant], ['beantragt', konto.beantragt]];
  const segmente = teile.filter(([, tage]) => tage > 0).map(([art, tage]) =>
    '<div class="segment segment-' + art + '" style="width:' + (tage / konto.anspruch * 100).toFixed(2) + '%"></div>').join('');
  const legende = teile.map(([art, tage]) => '<span><i class="legende-farbe segment-' + art + '"></i>' + tage + ' ' + art + '</span>').join('');
  const inhalt = '<div class="gross-wert"><span class="gross-zahl">' + mehrzahl(konto.verfuegbar, 'Tag', 'Tage') + '</span> '
    + '<span class="gedaempft">verfügbar von ' + konto.anspruch + '</span></div>'
    + '<div class="segmentbalken">' + segmente + '</div><div class="legende">' + legende + '</div>';
  return box('Ferienkonto ' + heute().slice(0, 4), inhalt, { codes: ['FA_05'] });
}

function kalenderBox(personId, monat) {
  const erster = monatsErster(monat);
  const letzter = monatsLetzter(monat);
  const abwesenheiten = abwesenheitenImZeitraum(personId, erster, letzter);
  let zeilen = '';
  for (let montag = montagDerWoche(erster); montag <= letzter; montag = plusTage(montag, 7)) {
    let zellen = '<td class="kw">' + kalenderwoche(montag) + '</td>';
    for (let i = 0; i < 7; i++) {
      const datum = plusTage(montag, i);
      zellen += monatVon(datum) === monat ? kalenderZelle(personId, datum, abwesenheiten) : '<td></td>';
    }
    zeilen += '<tr>' + zellen + '</tr>';
  }
  const kopf = '<tr><th class="kw">KW</th>' + WOCHENTAGE_KURZ.map(t => '<th>' + t + '</th>').join('') + '</tr>';
  const rechts = '<div class="knopfgruppe">'
    + iconKnopf('links', 'kalender-zurueck', 'Vorheriger Monat', { gesperrt: monat <= KALENDER_VON })
    + iconKnopf('rechts', 'kalender-vor', 'Nächster Monat', { gesperrt: monat >= KALENDER_BIS }) + '</div>';
  const legende = '<div class="legende"><span><i class="legende-farbe kal-bewilligt"></i>bewilligt</span>'
    + '<span><i class="legende-farbe kal-beantragt"></i>beantragt</span>'
    + '<span><i class="legende-farbe kal-feiertag"></i>Feiertag</span></div>';
  return box(monatText(monat), '<table class="kalender"><thead>' + kopf + '</thead><tbody>' + zeilen + '</tbody></table>' + legende, { rechts });
}

function kalenderZelle(personId, datum, abwesenheiten) {
  const klassen = ['kal-tag'];
  const name = feiertag(datum);
  let titel = name || '';
  if (!personMit(personId).tage.includes(wochentag(datum))) klassen.push('kal-frei');
  if (name) {
    klassen.push('kal-feiertag');
  } else if (istArbeitstag(personId, datum)) {
    const abwesenheit = abwesenheiten.find(a => a.von <= datum && datum <= a.bis);
    if (abwesenheit) {
      klassen.push(abwesenheit.status === 'beantragt' ? 'kal-beantragt' : 'kal-bewilligt');
      titel = abwesenheit.art + ', ' + abwesenheit.status;
    }
  }
  if (datum === heute()) klassen.push('kal-heute');
  return '<td><div class="' + klassen.join(' ') + '"' + (titel ? ' title="' + esc(titel) + '"' : '') + '>'
    + '<span>' + Number(datum.slice(8)) + '</span>' + (name ? '<small>' + esc(name) + '</small>' : '') + '</div></td>';
}

function antragBox(personId, antrag) {
  const kollegen = stellvertretungenFuer(personId).map(p => ({ wert: p.id, text: vollerName(p.id) }));
  const datumFeld = name => '<input type="date" data-feld="antrag.' + name + '" value="' + esc(antrag[name]) + '"'
    + ' min="' + ANTRAG_FRUEHESTENS + '" max="' + ANTRAG_SPAETESTENS + '">';
  const felder = '<div class="formular">'
    + feld('Art', auswahlFeld('antrag.art', textOptionen(ABWESENHEITSARTEN), antrag.art), 'ganz')
    + feld('Von', datumFeld('von')) + feld('Bis', datumFeld('bis'))
    + feld('Stellvertretung', auswahlFeld('antrag.stellvertretung', [{ wert: '', text: 'keine' }].concat(kollegen), antrag.stellvertretung), 'ganz')
    + feld('Bemerkung', '<input type="text" data-feld="antrag.bemerkung" value="' + esc(antrag.bemerkung) + '" maxlength="80" autocomplete="off">', 'ganz')
    + '</div>';
  return box('Neuer Antrag', felder + '<div id="antrag-pruefung">' + antragPruefungHtml(personId, antrag) + '</div>', { codes: ['FA_05'] });
}

function antragPruefungHtml(personId, antrag) {
  const ergebnis = antragPruefen(personId, antrag);
  let rechnung;
  if (ergebnis.fehler) {
    rechnung = '<p class="rechnung-fehler">' + esc(ergebnis.fehler) + '</p>';
  } else {
    const ausnahmen = ausnahmenText(ergebnis.info);
    rechnung = '<p class="rechnung-titel">' + mehrzahl(ergebnis.info.tage, 'Arbeitstag', 'Arbeitstage') + '</p>'
      + (ausnahmen ? '<p>' + esc(ausnahmen) + '</p>' : '')
      + (antrag.art === 'Ferien' ? '<p>Ferien-Rest nach dem Antrag: <strong>' + mehrzahl(ergebnis.restNachher, 'Tag', 'Tage') + '</strong></p>' : '');
  }
  const weg = istVertraulich(antrag.art)
    ? 'Geht direkt an das Personalbüro. Vorgesetzte sehen den Grund nicht.'
    : 'Geht zur Bewilligung an ' + vollerName(vorgesetzteVon(personId)) + '.';
  return '<div class="rechnung" aria-live="polite">' + rechnung + '</div>'
    + '<p class="gedaempft antrag-weg">' + esc(weg) + '</p>'
    + knopf('Antrag einreichen', 'antrag', { klasse: 'knopf-primaer', gesperrt: Boolean(ergebnis.fehler) });
}

function ausnahmenText(info) {
  const teile = [];
  if (info.wochenende) teile.push('Wochenenden');
  if (info.freieTage) teile.push('arbeitsfreie Tage');
  for (const datum of info.feiertage) teile.push(datumKurz(datum) + ' (' + feiertag(datum) + ')');
  if (!teile.length) return '';
  const einzeln = teile.length === 1 && info.feiertage.length === 1;
  return aufzaehlung(teile) + (einzeln ? ' wird' : ' werden') + ' nicht angerechnet.';
}

function meineAbwesenheitenBox(personId) {
  const liste = Z.abwesenheiten.filter(a => a.person === personId)
    .sort((a, b) => b.von.localeCompare(a.von) || b.id - a.id);
  const zeilen = liste.map(a => '<tr><td class="nowrap">' + zeitraumText(a.von, a.bis, true) + '</td>'
    + '<td>' + esc(a.art) + (a.bemerkung ? ' <span class="klein">' + esc(a.bemerkung) + '</span>' : '') + '</td>'
    + '<td class="zahl">' + arbeitstage(personId, a.von, a.bis) + '</td>'
    + '<td>' + statusZelle(a) + '</td>'
    + '<td class="aktion">' + (a.status === 'beantragt' ? knopf('Zurückziehen', 'zurueckziehen', { wert: a.id, klasse: 'knopf-klein' }) : '') + '</td></tr>').join('');
  const kopf = '<th>Zeitraum</th><th>Art</th><th class="zahl">Tage</th><th>Status</th><th class="aktion"></th>';
  const inhalt = zeilen ? tabelle(kopf, zeilen, 'tabelle-abwesenheiten') : '<p class="gedaempft">Keine Abwesenheiten erfasst.</p>';
  return box('Meine Abwesenheiten', inhalt);
}

function statusZelle(abwesenheit) {
  if (istVertraulich(abwesenheit.art)) {
    return '<span class="gedaempft nowrap">' + icon('schloss', 'icon-klein') + ' für Vorgesetzte nicht sichtbar</span>';
  }
  return chip(abwesenheit.status);
}

// Monat

function ansichtMonat() {
  const personId = Z.ui.benutzer;
  const monat = meinUi().monat;
  const werte = monatsWerte(personId, monat);
  const hinweise = hinweiseFuer(personId, monatsErster(monat), monatsLetzter(monat));
  const auswahl = auswahlFeld('monat', monatsOptionen(), monat, ' class="auswahl-kopf" aria-label="Monat"');
  return seitenKopf('Monat', 'Monatsabschluss und Saldi', auswahl)
    + kacheln([
      kachel('Soll', dauer(werte.soll) + ' h', werte.laufend ? 'bis heute' : 'ganzer Monat'),
      kachel('Ist', dauer(werte.ist) + ' h', 'inkl. Abwesenheiten'),
      kachel('Differenz', saldoText(werte.differenz) + ' h', monatText(monat)),
      kachel('Gleitzeitsaldo', saldoText(werte.gleitzeit) + ' h', werte.laufend ? 'Stand jetzt' : 'am Monatsende', { codes: ['FA_10'] })
    ])
    + '<div class="raster raster-7-5"><div class="spalte">' + wochenBox(personId, monat) + '</div>'
    + '<div class="spalte">' + visumBox(personId, monat) + hinweisBox(hinweise) + '</div></div>';
}

function wochenBox(personId, monat) {
  const zeilen = monatsWochen(personId, monat).map(w => '<tr><td>KW ' + w.kw + '</td>'
    + '<td>' + zeitraumText(w.von, w.bis, false) + '</td><td class="zahl">' + dauer(w.soll) + '</td>'
    + '<td class="zahl">' + dauer(w.ist) + '</td><td class="zahl">' + saldoText(w.ist - w.soll) + '</td></tr>').join('');
  const kopf = '<th>Woche</th><th>Zeitraum</th><th class="zahl">Soll</th><th class="zahl">Ist</th><th class="zahl">Differenz</th>';
  const bereich = monatsBereich(monat);
  const absenzen = absenzTage(personId, bereich.von, bereich.bis);
  const text = Object.entries(absenzen).map(([art, tage]) => mehrzahl(tage, 'Tag', 'Tage') + ' ' + art).join(', ') || 'keine';
  return box('Wochen', tabelle(kopf, zeilen, 'tabelle-wochen') + '<p class="erklaerung abstand-oben">Abwesenheiten: ' + esc(text) + '</p>',
    { codes: ['FA_04'] });
}

function visumBox(personId, monat) {
  const visum = visumVon(personId, monat);
  let inhalt;
  if (!kannVisieren(monat)) {
    inhalt = '<p class="erklaerung">Visieren ist nach Monatsende möglich.</p>';
  } else if (visum) {
    inhalt = allesOk('Visiert am ' + datumLang(visum) + '. Das Personalbüro kann abschliessen.');
  } else {
    inhalt = '<p class="erklaerung">Mit dem Visum bestätigen Sie, dass die Zeiten im ' + monatText(monat) + ' stimmen.</p>'
      + knopf(monatText(monat) + ' visieren', 'visieren', { klasse: 'knopf-primaer abstand-oben' });
  }
  return box('Monat visieren', inhalt, { codes: ['FA_11'] });
}

// Projekte (Projektleitung)

function ansichtProjekte() {
  const personId = Z.ui.benutzer;
  const projekte = Z.projekte.filter(p => p.leitung === personId);
  const untertitel = 'Stand jetzt, ' + liveUhrzeit() + ' Uhr. Sichtbar sind nur Ihre Projekte.';
  if (!projekte.length) return seitenKopf('Projekte', untertitel) + '<p class="gedaempft">Sie leiten zurzeit keine Projekte.</p>';
  const gewaehlt = projekte.find(p => p.nr === meinUi().projekt) || projekte[0];
  return seitenKopf('Projekte', untertitel)
    + '<div class="projektkarten projektkarten-' + Math.min(projekte.length, 3) + '">'
    + projekte.map(p => projektKarte(p, p === gewaehlt)).join('') + '</div>'
    + '<div class="raster raster-9-4"><div class="spalte">' + projektDetail(gewaehlt) + '</div>'
    + '<div class="spalte">' + offeneAntraegeBox(personId) + abwesendImTeamBox(personId) + '</div></div>';
}

function projektKarte(projekt, aktiv) {
  const gebucht = projektGebucht(projekt.nr);
  const anteil = projektVerbrauch(projekt);
  const status = projektStatus(anteil);
  const rest = projekt.budget * 60 - gebucht;
  const restText = rest >= 0 ? 'Rest ' + dauer(rest) + ' h' : dauer(-rest) + ' h über Budget';
  return '<button type="button" class="box projektkarte' + (aktiv ? ' aktiv' : '') + '" data-aktion="projekt"'
    + ' data-wert="' + esc(projekt.nr) + '" aria-pressed="' + aktiv + '">'
    + '<div class="pk-kopf"><div><div class="klein">' + esc(projekt.nr) + '</div><div class="pk-name">' + esc(projekt.name) + '</div></div>'
    + chip(status.text, status.klasse) + '</div>'
    + '<div class="gross-wert"><span class="gross-zahl mittel">' + dauer(gebucht) + ' h</span> '
    + '<span class="gedaempft">von ' + esc(projekt.budget) + ' h</span></div>'
    + balken(anteil, anteil >= 0.85 ? 'warn' : '')
    + '<div class="klein pk-fuss">' + prozentText(anteil) + ' verbraucht, ' + restText + '</div></button>';
}

function projektDetail(projekt) {
  const buchungen = projektBuchungen(projekt.nr);
  const inhalt = '<div class="detail-oben">'
    + '<div><p class="abschnitt">Stunden pro Woche, alle Mitarbeitenden</p>' + wochenSaeulen(buchungen) + '</div>'
    + '<div><p class="abschnitt">Nach Mitarbeitenden, seit ' + datumKurz(DATEN_AB) + '</p>' + nachMitarbeitenden(buchungen)
    + '<p class="abschnitt">Nach Tätigkeit</p>' + nachTaetigkeit(buchungen) + '</div></div>'
    + '<h3>Letzte Buchungen</h3>' + letzteBuchungen(buchungen);
  return box(esc(projekt.nr + ' ' + projekt.name), inhalt, { codes: ['FA_02'] });
}

function summenNach(buchungen, schluessel) {
  const summen = new Map();
  for (const b of buchungen) summen.set(schluessel(b), (summen.get(schluessel(b)) || 0) + b.bis - b.von);
  return [...summen.entries()].sort((a, b) => b[1] - a[1]);
}

function wochenSaeulen(buchungen) {
  const aktuell = montagDerWoche(heute());
  const wochen = [];
  for (let montag = erstesMontag(); montag <= aktuell; montag = plusTage(montag, 7)) {
    const sonntag = plusTage(montag, 6);
    wochen.push({ montag, minuten: summeDauer(buchungen.filter(b => b.datum >= montag && b.datum <= sonntag)) });
  }
  const max = Math.max(1, ...wochen.map(w => w.minuten));
  return '<div class="saeulen">' + wochen.map(w => '<div class="saeule' + (w.montag === aktuell ? ' aktuell' : '') + '">'
    + '<span class="saeule-wert">' + dauer(w.minuten) + '</span>'
    + '<div class="saeule-balken" style="height:' + Math.round(w.minuten / max * 120) + 'px"></div>'
    + '<span class="saeule-kw">KW ' + kalenderwoche(w.montag) + '</span></div>').join('') + '</div>';
}

function nachMitarbeitenden(buchungen) {
  const eintraege = summenNach(buchungen, b => b.person);
  if (!eintraege.length) return '<p class="gedaempft">Noch keine Buchungen.</p>';
  const max = eintraege[0][1];
  return '<div class="balkenliste">' + eintraege.map(([id, minuten]) => '<div class="bl-zeile">'
    + '<span class="bl-name">' + esc(vollerName(id)) + '</span>' + balken(minuten / max, 'balken-duenn')
    + '<span class="zahl">' + dauer(minuten) + '</span></div>').join('') + '</div>';
}

function nachTaetigkeit(buchungen) {
  const eintraege = summenNach(buchungen, b => b.taetigkeit);
  if (!eintraege.length) return '';
  const total = eintraege.reduce((s, e) => s + e[1], 0);
  const teile = eintraege.map(([taetigkeit, minuten], i) => '<div class="stapel-teil taet-' + (i % 6) + '"'
    + ' style="width:' + (minuten / total * 100).toFixed(2) + '%" title="' + esc(taetigkeit + ' ' + dauer(minuten) + ' h') + '"></div>').join('');
  const legende = eintraege.map(([taetigkeit, minuten], i) => '<span><i class="legende-farbe taet-' + (i % 6) + '"></i>'
    + esc(taetigkeit) + ' ' + dauer(minuten) + '</span>').join('');
  return '<div class="stapelbalken">' + teile + '</div><div class="legende legende-zwei">' + legende + '</div>';
}

// Laufende zuerst, danach die zuletzt beendeten Buchungen
function letzteBuchungen(buchungen) {
  const tagHeute = heute();
  const liste = buchungen.slice().sort((a, b) => Number(Boolean(b.laeuft)) - Number(Boolean(a.laeuft))
    || b.datum.localeCompare(a.datum) || b.bis - a.bis || b.von - a.von).slice(0, 7);
  const kopf = '<th>Datum</th><th>Mitarbeiter/in</th><th class="breit">Tätigkeit</th><th class="breit">Bemerkung</th><th class="zahl">Dauer</th>';
  const zeilen = liste.map(b => '<tr' + (b.laeuft ? ' class="zeile-laeuft"' : '') + '>'
    + '<td class="nowrap">' + (b.datum === tagHeute ? 'Heute' : tagKurz(b.datum)) + ', ' + uhrzeit(b.von) + '</td>'
    + '<td>' + esc(vollerName(b.person)) + '<div class="klein schmal">' + esc(b.taetigkeit) + '</div></td>'
    + '<td class="breit">' + esc(b.taetigkeit) + '</td>'
    + '<td class="breit">' + esc(b.bemerkung) + (b.mobil ? ' ' + handySymbol() : '') + '</td>'
    + '<td class="zahl"><strong>' + dauer(b.bis - b.von) + '</strong>' + (b.laeuft ? ' <span class="klein">läuft</span>' : '') + '</td></tr>').join('');
  return zeilen ? tabelle(kopf, zeilen, 'tabelle-letzte') : '<p class="gedaempft">Noch keine Buchungen.</p>';
}

function offeneAntraegeBox(chefId) {
  const antraege = Z.abwesenheiten.filter(a => a.status === 'beantragt' && vorgesetzteVon(a.person) === chefId)
    .sort((a, b) => a.von.localeCompare(b.von));
  const inhalt = antraege.length ? antraege.map(antragKarte).join('') : '<p class="gedaempft">Keine offenen Anträge.</p>';
  return box('Offene Anträge', inhalt, { linie: true, codes: ['FA_05'] });
}

function antragKarte(antrag) {
  const tage = arbeitstage(antrag.person, antrag.von, antrag.bis);
  const vertretung = antrag.stellvertretung ? vollerName(antrag.stellvertretung) : 'keine';
  return '<div class="antrag"><strong>' + esc(vollerName(antrag.person)) + '</strong>'
    + '<div>' + esc(antrag.art) + ', ' + zeitraumText(antrag.von, antrag.bis, true) + ', ' + mehrzahl(tage, 'Tag', 'Tage') + '</div>'
    + '<div class="gedaempft">Stellvertretung: ' + esc(vertretung) + '</div>'
    + (antrag.bemerkung ? '<div class="gedaempft">Bemerkung: ' + esc(antrag.bemerkung) + '</div>' : '')
    + '<div class="knopfreihe">' + knopf('Bewilligen', 'bewilligen', { wert: antrag.id, klasse: 'knopf-primaer knopf-klein' })
    + knopf('Ablehnen', 'ablehnen', { wert: antrag.id, klasse: 'knopf-klein' }) + '</div></div>';
}

// Nur Name und Zeitraum, kein Grund (NFA_03)
function abwesendImTeamBox(chefId) {
  const von = heute();
  const bis = plusTage(von, 35);
  const team = teamVon(chefId).map(p => p.id);
  const liste = Z.abwesenheiten.filter(a => team.includes(a.person) && a.status !== 'abgelehnt' && a.von <= bis && a.bis >= von)
    .sort((a, b) => a.von.localeCompare(b.von) || a.id - b.id);
  const zeilen = liste.map(a => '<div class="team-zeile"><span>' + esc(vollerName(a.person))
    + (a.status === 'beantragt' ? ' ' + chip('beantragt') : '') + '</span>'
    + '<span class="gedaempft nowrap">' + zeitraumText(a.von, a.bis, false) + '</span></div>').join('');
  const inhalt = (zeilen || '<p class="gedaempft">Niemand abwesend.</p>')
    + '<p class="fussnote abstand-oben">Den Grund sieht nur das Personalbüro.</p>';
  return box('Abwesend im Team', inhalt, { codes: ['NFA_03'] });
}

// Übersicht (Entwicklungsleitung)

function ansichtUebersicht() {
  const projekte = kundenProjekte().map(p => ({ projekt: p, gebucht: projektGebucht(p.nr), anteil: projektVerbrauch(p) }))
    .sort((a, b) => b.anteil - a.anteil);
  const risiko = projekte.filter(x => x.anteil >= 0.85).length;
  const ueber = projekte.filter(x => x.anteil > 1);
  const monat = monatVon(heute());
  const stunden = projektstundenZwischen(monatsErster(monat), heute());
  return seitenKopf('Projektübersicht', 'Alle Projekte, Stand ' + datumLang(heute()))
    + kacheln([
      kachel('Aktive Projekte', String(projekte.length), risiko + ' mit Budget-Risiko'),
      kachel('Projektstunden ' + MONATE[Number(monat.slice(5)) - 1], dauer(stunden) + ' h', 'bis heute, alle Mitarbeitenden'),
      kachel('Ø Auslastung', prozentText(durchschnittAuslastung()), kwBereichText()),
      kachel('Über Budget', mehrzahl(ueber.length, 'Projekt', 'Projekte'),
        ueber.length ? esc(ueber.map(x => x.projekt.nr).join(', ')) : 'alle im Budget', { warn: ueber.length > 0 })
    ])
    + budgetTabelle(projekte);
}

function kwBereichText() {
  const wochen = auslastungWochen();
  return 'KW ' + kalenderwoche(wochen[0]) + ' bis ' + kalenderwoche(wochen[wochen.length - 1]);
}

function budgetTabelle(projekte) {
  const kopf = '<th>Projekt</th><th class="breit">Projektleitung</th><th class="zahl">Budget</th><th class="zahl">Gebucht</th>'
    + '<th class="spalte-verbrauch">Verbrauch</th><th>Status</th>';
  const zeilen = projekte.map(({ projekt, gebucht, anteil }) => {
    const status = projektStatus(anteil);
    return '<tr><td><span class="projekt-name">' + punkt(projekt.farbe) + '<span><strong>' + esc(projekt.nr) + '</strong> '
      + esc(projekt.name) + '</span></span></td>'
      + '<td class="breit">' + esc(vollerName(projekt.leitung)) + '</td>'
      + '<td class="zahl">' + esc(projekt.budget) + ' h</td><td class="zahl">' + dauer(gebucht) + ' h</td>'
      + '<td><div class="verbrauch">' + balken(anteil, anteil >= 0.85 ? 'warn' : '') + '<span class="zahl">' + prozentText(anteil) + '</span></div></td>'
      + '<td>' + chip(status.text, status.klasse) + '</td></tr>';
  }).join('');
  return box('Projekte nach Budgetverbrauch', tabelle(kopf, zeilen, 'tabelle-budget', 'budget'), { codes: ['FA_03'] });
}

// Auslastung (Entwicklungsleitung)

function ansichtAuslastung() {
  const wochen = auslastungWochen();
  const aktuell = montagDerWoche(heute());
  const stufen = [[1, 'unter 80 %'], [2, '80 bis 100 %'], [3, 'bis 105 %'], [4, 'über 105 %']];
  const legende = '<div class="legende">' + stufen.map(([stufe, text]) => '<span><i class="legende-farbe ausl-' + stufe + '"></i>' + text + '</span>').join('') + '</div>';
  const kopf = '<th>Mitarbeiter/in</th><th>Pensum</th>'
    + wochen.map(m => '<th class="mitte">KW ' + kalenderwoche(m) + (m === aktuell ? '<div class="klein">läuft</div>' : '') + '</th>').join('')
    + '<th>Abwesend geplant</th>';
  const zeilen = auslastungPersonen().map(p => '<tr><td><div>' + esc(vollerName(p.id)) + '</div><div class="klein">' + esc(p.funktion) + '</div></td>'
    + '<td class="nowrap">' + p.pensum + ' %</td>' + wochen.map(m => auslastungZelle(auslastung(p.id, m))).join('')
    + '<td>' + geplantText(p.id) + '</td></tr>').join('');
  const fuss = '<p class="fussnote abstand-oben">' + icon('schloss', 'icon-klein') + ' Gründe von Abwesenheiten sind hier nicht sichtbar.</p>';
  return seitenKopf('Auslastung', 'Projektstunden im Verhältnis zur Soll-Arbeitszeit, ' + kwBereichText())
    + box('Mitarbeitende', tabelle(kopf, zeilen, 'tabelle-auslastung', 'auslastung') + fuss, { rechts: legende, codes: ['FA_13'] });
}

function auslastungZelle(wert) {
  if (wert.abwesend) return '<td class="ausl ausl-abwesend">abwesend</td>';
  if (wert.anteil === null) return '<td class="ausl">-</td>';
  const prozent = Math.round(wert.anteil * 100);
  const stufe = prozent < 80 ? 1 : prozent <= 100 ? 2 : prozent <= 105 ? 3 : 4;
  return '<td class="ausl ausl-' + stufe + '">' + prozent + ' %</td>';
}

// Abwesenheiten der nächsten 6 Wochen, nur Daten und kein Grund
function geplantText(personId) {
  const von = heute();
  const bis = plusTage(von, 42);
  const liste = Z.abwesenheiten.filter(a => a.person === personId && a.status !== 'abgelehnt' && a.von <= bis && a.bis >= von)
    .sort((a, b) => a.von.localeCompare(b.von));
  if (!liste.length) return '<span class="gedaempft">-</span>';
  return liste.map(a => '<div class="nowrap">' + zeitraumText(a.von, a.bis, false) + (a.status === 'beantragt' ? ' (beantragt)' : '') + '</div>').join('');
}

// Monatsauswertung (Personalbüro)

function ansichtMonatsauswertung() {
  const monat = Z.ui.pbMonat;
  const bereich = monatsBereich(monat);
  const zeilen = Z.personen.map(p => ({ person: p, werte: monatsWerte(p.id, monat), visum: visumVon(p.id, monat) }));
  const visiert = zeilen.filter(z => z.visum).length;
  const offen = zeilen.length - visiert;
  const hinweise = hinweiseMonatAlle(monat);
  const gleitzeit = zeilen.reduce((s, z) => s + z.werte.gleitzeit, 0);
  const ueberzeit = zeilen.reduce((s, z) => s + z.werte.ueberzeit, 0);
  const rechts = auswahlFeld('pbMonat', monatsOptionen(), monat, ' class="auswahl-kopf" aria-label="Monat"')
    + knopf(icon('download') + 'CSV für Lohnbuchhaltung', 'csv', { klasse: 'knopf-primaer' });
  return seitenKopf('Monatsauswertung', monatText(monat), rechts)
    + kacheln([
      kachel('Visiert', bereich.laufend ? '-' : visiert + ' von ' + zeilen.length,
        bereich.laufend ? 'Monat läuft noch' : (offen ? offen + ' noch offen' : 'alle visiert'), { codes: ['FA_11'] }),
      kachel('Gleitzeit total', saldoText(gleitzeit) + ' h', 'alle Mitarbeitenden', { codes: ['FA_10'] }),
      kachel('Überzeit', dauer(ueberzeit) + ' h', 'über 45 h pro Woche'),
      kachel('Hinweise Arbeitsgesetz', String(hinweise.length), hinweise.length ? 'siehe unten' : 'keine Verstösse',
        { warn: hinweise.length > 0, codes: ['FA_06'] })
    ])
    + monatsdatenBox(zeilen)
    + '<div class="raster raster-7-5">' + hinweiseAlleBox(hinweise) + uebergabeBox() + '</div>';
}

function monatsdatenBox(zeilen) {
  const kopf = '<th>Mitarbeiter/in</th><th class="zahl">Pensum</th><th class="zahl">Soll</th><th class="zahl">Ist</th>'
    + '<th class="zahl">Differenz</th><th class="zahl">Gleitzeit</th><th class="zahl">Überzeit</th><th class="zahl">Ferien Rest</th>'
    + '<th>Absenzen</th><th>Status</th>';
  const html = zeilen.map(({ person, werte, visum }) => '<tr><td class="nowrap"><strong>' + esc(vollerName(person.id)) + '</strong></td>'
    + '<td class="zahl">' + person.pensum + ' %</td><td class="zahl">' + dauer(werte.soll) + '</td><td class="zahl">' + dauer(werte.ist) + '</td>'
    + '<td class="zahl">' + saldoText(werte.differenz) + '</td><td class="zahl"><strong>' + saldoText(werte.gleitzeit) + '</strong></td>'
    + '<td class="zahl' + (werte.ueberzeit > 0 ? ' warn-text' : '') + '">' + dauer(werte.ueberzeit) + '</td>'
    + '<td class="zahl">' + ferienKonto(person.id).rest + ' T</td>'
    + '<td class="nowrap">' + absenzenText(werte.absenzen) + '</td>'
    + '<td>' + (visum ? chip('visiert') : chip('offen')) + '</td></tr>').join('');
  const fuss = '<p class="fussnote abstand-oben">Ist inklusive Gutschrift für Abwesenheiten. '
    + icon('schloss', 'icon-klein') + ' Krankheit und Unfall sieht nur das Personalbüro.</p>';
  return box('Monatsdaten', tabelle(kopf, html, 'tabelle-monatsdaten', 'monatsdaten') + fuss, { codes: ['FA_04'] });
}

function absenzenText(absenzen) {
  const teile = ABWESENHEITSARTEN.filter(art => absenzen[art]).map(art => absenzen[art] + ' ' + esc(art)
    + (istVertraulich(art) ? ' ' + icon('schloss', 'icon-klein') : ''));
  return teile.length ? teile.join(', ') : '<span class="gedaempft">-</span>';
}

function hinweiseAlleBox(hinweise) {
  const eintraege = hinweise.map(h => '<li>' + icon('warnung') + '<span><strong>' + esc(vollerName(h.personId)) + ', '
    + (h.datum ? tagKurz(h.datum) : 'KW ' + kalenderwoche(h.woche)) + ':</strong> ' + esc(h.text)
    + ' <span class="artikel">ArG Art. ' + h.artikel + '</span></span></li>').join('');
  const inhalt = eintraege ? '<ul class="hinweisliste">' + eintraege + '</ul>' : allesOk('Keine Hinweise.');
  return box('Hinweise Arbeitsgesetz', inhalt, { codes: ['FA_06'] });
}

function uebergabeBox() {
  const liste = Z.uebergaben.slice().sort((a, b) => b.monat.localeCompare(a.monat));
  const inhalt = '<p class="gedaempft">CSV mit Monatssaldi und Absenzen für alle ' + Z.personen.length + ' Mitarbeitenden.</p>'
    + knopf(icon('download') + 'CSV erstellen', 'csv', { klasse: 'knopf-primaer abstand-oben' })
    + liste.map(u => '<p class="gedaempft abstand-oben">' + monatText(u.monat) + ' übergeben am ' + datumLang(u.datum) + '</p>').join('');
  return box('Übergabe Lohnbuchhaltung', inhalt, { codes: ['NFA_12'] });
}

// Absenzen (Personalbüro): hier mit Krankheit und Unfall

function ansichtAbsenzen() {
  const liste = Z.abwesenheiten.filter(a => a.bis >= '2026-10-01')
    .sort((a, b) => b.von.localeCompare(a.von) || a.id - b.id);
  const kopf = '<th>Mitarbeiter/in</th><th>Art</th><th>Zeitraum</th><th class="zahl">Tage</th><th>Status</th>';
  const zeilen = liste.map(a => '<tr><td>' + esc(vollerName(a.person)) + '</td>'
    + '<td>' + esc(a.art) + (a.bemerkung ? ' <span class="klein">' + esc(a.bemerkung) + '</span>' : '') + '</td>'
    + '<td class="nowrap">' + zeitraumText(a.von, a.bis, true) + '</td>'
    + '<td class="zahl">' + arbeitstage(a.person, a.von, a.bis) + '</td><td>' + chip(a.status) + '</td></tr>').join('');
  const rechts = '<span class="box-info">' + icon('schloss', 'icon-klein') + ' vollständige Angaben nur im Personalbüro' + anf(['NFA_03']) + '</span>';
  return seitenKopf('Absenzen', 'Alle Mitarbeitenden, ab Oktober 2026')
    + box('Abwesenheiten', tabelle(kopf, zeilen, 'tabelle-absenzen', 'absenzen'), { rechts, codes: ['FA_05'] });
}

// Stammdaten (Personalbüro)

function ansichtStammdaten() {
  return seitenKopf('Stammdaten', 'Projekte, Arbeitszeitmodell und Abwesenheitsarten')
    + '<div class="raster raster-3-2"><div class="spalte">' + projektlisteBox() + '</div>'
    + '<div class="spalte">' + neuesProjektBox() + modellBox() + '</div></div>';
}

function projektlisteBox() {
  const kopf = '<th>Nr.</th><th>Bezeichnung</th><th class="breit">Projektleitung</th><th class="zahl">Budget</th><th class="zahl">Gebucht</th>';
  const zeilen = Z.projekte.map(p => {
    const intern = p.nr === 'INT';
    return '<tr><td class="nowrap"><span class="projekt-name">' + punkt(p.farbe) + '<span>' + esc(p.nr) + '</span></span></td>'
      + '<td>' + esc(p.name) + '</td><td class="breit">' + (p.leitung ? esc(vollerName(p.leitung)) : '-') + '</td>'
      + '<td class="zahl">' + (intern ? '-' : esc(p.budget) + ' h') + '</td>'
      + '<td class="zahl">' + (intern ? '-' : dauer(projektGebucht(p.nr)) + ' h') + '</td></tr>';
  }).join('');
  return box('Projekte', tabelle(kopf, zeilen, 'tabelle-projekte', 'projekte'), { codes: ['NFA_11'] });
}

function projektleitungen() {
  return Z.personen.filter(p => p.funktion.startsWith('Projektleiter'));
}

function neuesProjektBox() {
  const np = Z.ui.neuesProjekt;
  const leitungen = projektleitungen().map(p => ({ wert: p.id, text: vollerName(p.id) }));
  const felder = '<div class="formular">'
    + feld('Nummer', '<input type="text" data-feld="np.nummer" value="' + esc(np.nummer) + '" placeholder="P-2080" maxlength="6" autocomplete="off">')
    + feld('Budget (h)', '<input type="number" data-feld="np.budget" value="' + esc(np.budget) + '" placeholder="300" min="1" step="10">')
    + feld('Bezeichnung', '<input type="text" data-feld="np.bezeichnung" value="' + esc(np.bezeichnung) + '"'
      + ' placeholder="z. B. Kantonsspital Erweiterung" maxlength="60" autocomplete="off">', 'ganz')
    + feld('Projektleitung', auswahlFeld('np.leitung', leitungen, np.leitung), 'ganz') + '</div>';
  const fehler = '<ul id="np-fehler" class="fehlerliste" aria-live="polite">'
    + np.fehler.map(f => '<li>' + icon('warnung', 'icon-klein') + esc(f) + '</li>').join('') + '</ul>';
  return box('Neues Projekt', felder + fehler + knopf('Projekt erfassen', 'projekt-erfassen', { klasse: 'knopf-primaer abstand-oben' }),
    { codes: ['NFA_11'] });
}

function modellBox() {
  const arten = ['Ferien', 'Militär / Zivilschutz', 'Weiterbildung', 'Krankheit / Unfall', 'Andere'];
  return box('Arbeitszeitmodell', '<p class="gedaempft">Vollzeit 42 h pro Woche, ' + dauer(SOLL_PRO_TAG) + ' h pro Tag. '
    + 'Gleitzeit ohne Blockzeiten. Pausen und Höchstarbeitszeit nach Arbeitsgesetz.</p>'
    + '<h3>Abwesenheitsarten</h3><div class="chips">' + arten.map(a => '<span class="chip chip-grau">' + esc(a) + '</span>').join('') + '</div>');
}

// Dialoge

function dialogHtml(dialog) {
  return dialog.art === 'csv' ? csvDialogHtml(dialog) : buchungDialogHtml(dialog);
}

function buchungDialogHtml(dialog) {
  const w = dialog.werte;
  const zeitFeld = name => '<input type="time" data-feld="dlg.' + name + '" value="' + esc(w[name]) + '" step="60">';
  const felder = '<div class="formular formular-3">'
    + feld('Datum', '<input type="date" data-feld="dlg.datum" value="' + esc(w.datum) + '" min="' + DATEN_AB + '" max="' + heute() + '">', 'feld-datum')
    + feld('Von', zeitFeld('von')) + feld('Bis', zeitFeld('bis'))
    + feld('Projekt', auswahlFeld('dlg.projekt', projektOptionen(), w.projekt), 'doppelt')
    + feld('Tätigkeit', auswahlFeld('dlg.taetigkeit', textOptionen(TAETIGKEITEN), w.taetigkeit))
    + feld('Ort', auswahlFeld('dlg.ort', textOptionen(ORTE), w.ort))
    + feld('Bemerkung', '<input type="text" data-feld="dlg.bemerkung" value="' + esc(w.bemerkung) + '" maxlength="80" autocomplete="off">', 'doppelt')
    + '</div>';
  const ergebnis = buchungErgebnis(dialog);
  const loeschen = dialog.id ? knopf('Löschen', 'loeschen', { klasse: 'knopf-gefahr links' }) : '';
  return '<h2 id="dialog-titel">' + (dialog.id ? 'Buchung bearbeiten' : 'Zeit nachtragen') + '</h2>' + felder
    + '<div id="dialog-pruefung" class="dialog-pruefung" aria-live="polite">' + ergebnis.html + '</div>'
    + '<div class="dialog-knoepfe">' + loeschen + knopf('Abbrechen', 'dialog-schliessen')
    + knopf('Speichern', 'speichern', { klasse: 'knopf-primaer', gesperrt: !ergebnis.ok }) + '</div>';
}

function buchungErgebnis(dialog) {
  const personId = Z.ui.benutzer;
  const pruefung = buchungPruefen(personId, dialog.werte, dialog.id);
  if (pruefung.fehler.length) {
    return { ok: false, html: '<ul class="fehlerliste">' + pruefung.fehler.map(f => '<li>' + icon('warnung', 'icon-klein') + esc(f) + '</li>').join('') + '</ul>' };
  }
  const hinweise = buchungVorschau(personId, dialog.werte, pruefung.von, pruefung.bis, dialog.id);
  const vorschau = hinweise.length ? hinweise.map(h => warnMeldung(h, false)).join('') : allesOk('Pausen und Ruhezeit eingehalten.');
  return { ok: true, html: '<p class="dauer-zeile">Dauer <strong>' + dauer(pruefung.bis - pruefung.von) + ' h</strong></p>' + vorschau };
}

function csvDialogHtml(dialog) {
  return '<h2 id="dialog-titel">CSV ' + monatText(dialog.monat) + '</h2>'
    + '<p class="gedaempft">Format für den Import in die Lohnbuchhaltung, ein Datensatz pro Person.</p>'
    + '<textarea class="csv-vorschau" readonly wrap="off" spellcheck="false" aria-label="CSV-Vorschau">' + esc(csvFuerMonat(dialog.monat)) + '</textarea>'
    + '<div class="dialog-knoepfe">' + knopf('Schliessen', 'dialog-schliessen') + knopf('Kopieren', 'csv-kopieren')
    + knopf(icon('download') + 'Herunterladen', 'csv-herunterladen', { klasse: 'knopf-primaer' }) + '</div>';
}
