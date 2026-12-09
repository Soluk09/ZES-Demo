// Fachregeln: Soll und Ist, Gleitzeit, Ferien, Arbeitsgesetz, Auslastung und Budget.
// Alle Funktionen lesen den Zustand Z aus app.js. Zeiten sind Minuten.

function personMit(id) {
  return Z.personen.find(p => p.id === id);
}

function projektMit(nr) {
  return Z.projekte.find(p => p.nr === nr);
}

function vollerName(id) {
  const person = personMit(id);
  return person.vorname + ' ' + person.nachname;
}

function feiertag(datum) {
  return FEIERTAGE[datum] || null;
}

function istArbeitstag(personId, datum) {
  return personMit(personId).tage.includes(wochentag(datum)) && !feiertag(datum);
}

function sollAm(personId, datum) {
  return istArbeitstag(personId, datum) ? SOLL_PRO_TAG : 0;
}

// Nur bewilligte oder erfasste Abwesenheiten zählen für Gutschrift und Auslastung.
function zaehlt(abwesenheit) {
  return abwesenheit.status === 'bewilligt' || abwesenheit.status === 'erfasst';
}

function abwesenheitAm(personId, datum) {
  return Z.abwesenheiten.find(a => a.person === personId && zaehlt(a) && a.von <= datum && datum <= a.bis) || null;
}

function gutschriftAm(personId, datum) {
  return abwesenheitAm(personId, datum) ? sollAm(personId, datum) : 0;
}

function indexAufbauen() {
  Z.index = new Map();
  for (const buchung of Z.buchungen) {
    const schluessel = buchung.person + '|' + buchung.datum;
    if (!Z.index.has(schluessel)) Z.index.set(schluessel, []);
    Z.index.get(schluessel).push(buchung);
  }
  for (const liste of Z.index.values()) liste.sort((a, b) => a.von - b.von);
}

// Die laufende Zeitmessung als Buchung bis jetzt
function laufendeBuchung(personId) {
  const laufend = Z.laufend[personId];
  if (!laufend) return null;
  const bis = laufend.datum === heute() ? Math.max(laufend.von, jetztMinute()) : 24 * 60;
  return { ...laufend, id: 'laufend', person: personId, bis, laeuft: true };
}

function alleLaufenden() {
  return Object.keys(Z.laufend).map(laufendeBuchung);
}

function buchungenAm(personId, datum) {
  const liste = (Z.index.get(personId + '|' + datum) || []).slice();
  const laufend = laufendeBuchung(personId);
  if (laufend && laufend.datum === datum) {
    liste.push(laufend);
    liste.sort((a, b) => a.von - b.von);
  }
  return liste;
}

function summeDauer(liste) {
  return liste.reduce((summe, b) => summe + b.bis - b.von, 0);
}

function gebuchtAm(personId, datum) {
  return summeDauer(buchungenAm(personId, datum));
}

function istAm(personId, datum) {
  return gebuchtAm(personId, datum) + gutschriftAm(personId, datum);
}

function differenzZwischen(personId, von, bis) {
  let summe = 0;
  for (const datum of tageZwischen(von, bis)) summe += istAm(personId, datum) - sollAm(personId, datum);
  return summe;
}

// Gleitzeitsaldo am Abend des Stichtags
function gleitzeitBis(personId, datum) {
  return (Z.uebertrag[personId] || 0) + differenzZwischen(personId, DATEN_AB, datum);
}

function gleitzeitGestern(personId) {
  return gleitzeitBis(personId, plusTage(heute(), -1));
}

// Arbeitsgesetz

function pausenIn(liste) {
  const pausen = [];
  if (!liste.length) return pausen;
  let ende = liste[0].bis;
  for (const buchung of liste.slice(1)) {
    if (buchung.von - ende >= 15) pausen.push({ von: ende, bis: buchung.von });
    ende = Math.max(ende, buchung.bis);
  }
  return pausen;
}

function noetigePause(arbeit) {
  if (arbeit > 9 * 60) return 60;
  if (arbeit > 7 * 60) return 30;
  if (arbeit > 5 * 60 + 30) return 15;
  return 0;
}

// ersatz: { datum: buchungen } für die Vorschau im Dialog
function listeAm(personId, datum, ersatz) {
  return ersatz && ersatz[datum] ? ersatz[datum] : buchungenAm(personId, datum);
}

function letztesEndeVor(personId, datum, ersatz) {
  for (let i = 1; i <= 7; i++) {
    const tag = plusTage(datum, -i);
    const liste = listeAm(personId, tag, ersatz);
    if (liste.length) return { datum: tag, minute: Math.max(...liste.map(b => b.bis)) };
  }
  return null;
}

function pausenHinweis(arbeit, pause, noetig) {
  const ist = pause ? 'aber nur ' + pause + ' Min. Pause' : 'aber keine Pause';
  return dauer(arbeit) + ' h gearbeitet, ' + ist + '. Nötig sind ' + noetig + ' Min.';
}

function tagesPruefung(personId, datum, ersatz) {
  const liste = listeAm(personId, datum, ersatz);
  const pruefung = {
    datum, arbeit: summeDauer(liste), pausen: [], pause: 0, noetig: 0,
    beginn: null, ende: null, vorher: null, ruhezeit: null, hinweise: []
  };
  if (!liste.length) return pruefung;

  pruefung.pausen = pausenIn(liste);
  pruefung.pause = summeDauer(pruefung.pausen);
  pruefung.noetig = noetigePause(pruefung.arbeit);
  pruefung.beginn = liste[0].von;
  pruefung.ende = Math.max(...liste.map(b => b.bis));
  if (pruefung.pause < pruefung.noetig) {
    pruefung.hinweise.push({ artikel: '15', text: pausenHinweis(pruefung.arbeit, pruefung.pause, pruefung.noetig) });
  }

  pruefung.vorher = letztesEndeVor(personId, datum, ersatz);
  if (pruefung.vorher) {
    pruefung.ruhezeit = (tagNr(datum) - tagNr(pruefung.vorher.datum)) * 24 * 60 + pruefung.beginn - pruefung.vorher.minute;
    if (pruefung.ruhezeit < 11 * 60) {
      pruefung.hinweise.push({
        artikel: '15a',
        text: 'Ruhezeit nur ' + dauer(pruefung.ruhezeit) + ' h (Ende ' + uhrzeit(pruefung.vorher.minute)
          + ', Beginn ' + uhrzeit(pruefung.beginn) + '). Nötig sind 11 h.'
      });
    }
  }

  const rahmen = pruefung.ende - pruefung.beginn;
  if (rahmen > 14 * 60) {
    pruefung.hinweise.push({
      artikel: '10',
      text: 'Tagesrahmen ' + dauer(rahmen) + ' h (' + zeitbereich(pruefung.beginn, pruefung.ende) + '). Erlaubt sind 14 h.'
    });
  }
  return pruefung;
}

function wochenArbeit(personId, montag) {
  let summe = 0;
  for (let i = 0; i < 7; i++) summe += gebuchtAm(personId, plusTage(montag, i));
  return summe;
}

function wochenHinweis(personId, montag) {
  const arbeit = wochenArbeit(personId, montag);
  if (arbeit <= WOCHE_MAX) return null;
  return {
    artikel: '9',
    text: dauer(arbeit) + ' h gearbeitet, Höchstarbeitszeit von 45 h überschritten ('
      + dauer(arbeit - WOCHE_MAX) + ' h Überzeit).'
  };
}

// Hinweise aller Tage im Zeitraum und aller Wochen, deren Freitag im Zeitraum liegt
function hinweiseFuer(personId, von, bis) {
  const hinweise = [];
  const ende = bis < heute() ? bis : heute();
  for (const datum of tageZwischen(von, ende)) {
    for (const hinweis of tagesPruefung(personId, datum).hinweise) {
      hinweise.push({ ...hinweis, personId, datum, sortierung: datum });
    }
  }
  for (let montag = montagDerWoche(von); montag <= ende; montag = plusTage(montag, 7)) {
    const freitag = plusTage(montag, 4);
    if (freitag < von || freitag > bis) continue;
    const hinweis = wochenHinweis(personId, montag);
    if (hinweis) hinweise.push({ ...hinweis, personId, woche: montag, sortierung: freitag });
  }
  return hinweise.sort((a, b) => a.sortierung.localeCompare(b.sortierung));
}

function hinweiseMonatAlle(monat) {
  const hinweise = [];
  for (const person of Z.personen) {
    hinweise.push(...hinweiseFuer(person.id, monatsErster(monat), monatsLetzter(monat)));
  }
  return hinweise.sort((a, b) => a.sortierung.localeCompare(b.sortierung));
}

function ueberzeitWoche(personId, montag) {
  return Math.max(0, wochenArbeit(personId, montag) - WOCHE_MAX);
}

// Überzeit zählt in dem Monat, in dem der Freitag der Woche liegt.
function ueberzeitZwischen(personId, von, bis) {
  let summe = 0;
  const ende = bis < heute() ? bis : heute();
  for (let montag = montagDerWoche(von); montag <= ende; montag = plusTage(montag, 7)) {
    const freitag = plusTage(montag, 4);
    if (freitag >= von && freitag <= bis) summe += ueberzeitWoche(personId, montag);
  }
  return summe;
}

function ueberzeitJahr(personId) {
  const jahr = heute().slice(0, 4);
  return (Z.ueberzeitVortrag[personId] || 0) + ueberzeitZwischen(personId, DATEN_AB, jahr + '-12-31');
}

// Ferien

function ferienAnspruch(personId) {
  return Math.round(25 * personMit(personId).pensum / 100);
}

function ferienKonto(personId) {
  const jahr = heute().slice(0, 4);
  const konto = { anspruch: ferienAnspruch(personId), bezogen: 0, geplant: 0, beantragt: 0 };
  for (const a of Z.abwesenheiten) {
    if (a.person !== personId || a.art !== 'Ferien') continue;
    for (const datum of tageZwischen(a.von, a.bis)) {
      if (!datum.startsWith(jahr) || !istArbeitstag(personId, datum)) continue;
      if (a.status === 'bewilligt') {
        if (datum <= heute()) konto.bezogen++;
        else konto.geplant++;
      } else if (a.status === 'beantragt') {
        konto.beantragt++;
      }
    }
  }
  konto.rest = konto.anspruch - konto.bezogen - konto.geplant;
  konto.verfuegbar = konto.rest - konto.beantragt;
  return konto;
}

// Arbeitstage der Person im Zeitraum, ohne Wochenenden, freie Tage und Feiertage
function arbeitstageInfo(personId, von, bis) {
  const person = personMit(personId);
  const jahr = heute().slice(0, 4);
  const info = { tage: 0, tageImJahr: 0, wochenende: false, freieTage: false, feiertage: [] };
  for (const datum of tageZwischen(von, bis)) {
    const tag = wochentag(datum);
    if (!person.tage.includes(tag)) {
      if (tag >= 5) info.wochenende = true;
      else info.freieTage = true;
    } else if (feiertag(datum)) {
      info.feiertage.push(datum);
    } else {
      info.tage++;
      if (datum.startsWith(jahr)) info.tageImJahr++;
    }
  }
  return info;
}

function arbeitstage(personId, von, bis) {
  return arbeitstageInfo(personId, von, bis).tage;
}

function abwesenheitenImZeitraum(personId, von, bis) {
  return Z.abwesenheiten
    .filter(a => a.person === personId && a.status !== 'abgelehnt' && a.von <= bis && a.bis >= von)
    .sort((a, b) => a.von.localeCompare(b.von));
}

function vorgesetzteVon(personId) {
  return personMit(personId).vorgesetzt;
}

function stellvertretungenFuer(personId) {
  const chef = vorgesetzteVon(personId);
  if (!chef) return [];
  return Z.personen.filter(p => p.id !== personId && p.vorgesetzt === chef);
}

function teamVon(chefId) {
  return Z.personen.filter(p => p.vorgesetzt === chefId);
}

// Krankheit und Unfall gehen nicht zur Bewilligung, sondern direkt ans Personalbüro.
function istVertraulich(art) {
  return art === 'Krankheit' || art === 'Unfall';
}

const ANTRAG_FRUEHESTENS = '2026-01-01';
const ANTRAG_SPAETESTENS = '2027-12-31';

function antragPruefen(personId, formular) {
  const { art, von, bis } = formular;
  if (!von || !bis) return { fehler: 'Zeitraum wählen.' };
  if (von < ANTRAG_FRUEHESTENS || bis > ANTRAG_SPAETESTENS) {
    return { fehler: 'Zeitraum zwischen ' + datumLang(ANTRAG_FRUEHESTENS) + ' und ' + datumLang(ANTRAG_SPAETESTENS) + ' wählen.' };
  }
  if (bis < von) return { fehler: 'Bis liegt vor Von.' };
  const info = arbeitstageInfo(personId, von, bis);
  if (!info.tage) return { fehler: 'Keine Arbeitstage im Zeitraum.', info };
  const bestehend = abwesenheitenImZeitraum(personId, von, bis)[0];
  if (bestehend) {
    return { fehler: 'Überschneidet sich mit ' + bestehend.art + ' ' + zeitraumText(bestehend.von, bestehend.bis, true) + '.', info };
  }
  if (art !== 'Ferien') return { info };
  const konto = ferienKonto(personId);
  if (info.tageImJahr > konto.verfuegbar) {
    return { fehler: 'Zu wenig Ferientage: verfügbar sind noch ' + mehrzahl(konto.verfuegbar, 'Tag', 'Tage') + '.', info };
  }
  return { info, restNachher: konto.verfuegbar - info.tageImJahr };
}

// Buchungen

function laufendText(buchung) {
  return buchung.laeuft ? uhrzeit(buchung.von) + ' - läuft' : zeitbereich(buchung.von, buchung.bis);
}

// Prüft die Eingaben im Dialog; Fehler sperren das Speichern.
function buchungPruefen(personId, werte, eigeneId) {
  const fehler = [];
  const tagHeute = heute();
  const datumOk = Boolean(werte.datum) && werte.datum >= DATEN_AB && werte.datum <= tagHeute;
  if (!datumOk) fehler.push('Datum muss zwischen ' + datumLang(DATEN_AB) + ' und ' + datumLang(tagHeute) + ' liegen.');
  const von = zeitAusText(werte.von);
  const bis = zeitAusText(werte.bis);
  if (von === null || bis === null) {
    fehler.push('Von und Bis ausfüllen.');
  } else if (bis <= von) {
    fehler.push('Bis muss nach Von liegen.');
  } else if (werte.datum === tagHeute && bis > jetztMinute()) {
    fehler.push('Bis liegt in der Zukunft.');
  } else if (datumOk) {
    const konflikt = buchungenAm(personId, werte.datum).find(b => b.id !== eigeneId && von < b.bis && b.von < bis);
    if (konflikt) {
      fehler.push('Überschneidet sich mit ' + laufendText(konflikt) + ' (' + konflikt.projekt + ' ' + konflikt.taetigkeit + ').');
    }
  }
  return { fehler, von, bis };
}

// Vorschau nach Arbeitsgesetz für den Tag der Buchung und den Folgetag
function buchungVorschau(personId, werte, von, bis, eigeneId) {
  const neu = { id: 'neu', person: personId, datum: werte.datum, von, bis, projekt: werte.projekt };
  const liste = buchungenAm(personId, werte.datum).filter(b => b.id !== eigeneId).concat([neu]);
  liste.sort((a, b) => a.von - b.von);
  const ersatz = { [werte.datum]: liste };
  const hinweise = tagesPruefung(personId, werte.datum, ersatz).hinweise;
  const folgetag = plusTage(werte.datum, 1);
  const folge = tagesPruefung(personId, folgetag, ersatz).hinweise
    .filter(h => h.artikel === '15a')
    .map(h => ({ ...h, text: tagKurz(folgetag) + ': ' + h.text }));
  return hinweise.concat(folge);
}

// Budget und Projekte

function projektBuchungen(nr) {
  return Z.buchungen.filter(b => b.projekt === nr).concat(alleLaufenden().filter(b => b.projekt === nr));
}

// Gebucht = Vortrag + alle Buchungen + laufende Zeitmessungen
function projektGebucht(nr) {
  return projektMit(nr).vortrag * 60 + summeDauer(projektBuchungen(nr));
}

function projektVerbrauch(projekt) {
  return projekt.budget > 0 ? projektGebucht(projekt.nr) / (projekt.budget * 60) : 0;
}

function projektStatus(anteil) {
  if (anteil > 1) return { text: 'überschritten', klasse: 'ueberschritten' };
  if (anteil >= 0.85) return { text: 'kritisch', klasse: 'kritisch' };
  if (anteil >= 0.10) return { text: 'im Plan', klasse: 'plan' };
  return { text: 'gestartet', klasse: 'gestartet' };
}

function kundenProjekte() {
  return Z.projekte.filter(p => p.nr !== 'INT');
}

function projektstundenZwischen(von, bis) {
  const liste = Z.buchungen.concat(alleLaufenden());
  return summeDauer(liste.filter(b => b.projekt !== 'INT' && b.datum >= von && b.datum <= bis));
}

// Auslastung = Projektstunden ohne INT / Soll der anwesenden Tage
function auslastung(personId, montag) {
  let projektMinuten = 0;
  let soll = 0;
  let sollTage = 0;
  let abwesendTage = 0;
  for (let i = 0; i < 7; i++) {
    const datum = plusTage(montag, i);
    projektMinuten += summeDauer(buchungenAm(personId, datum).filter(b => b.projekt !== 'INT'));
    const tagSoll = sollAm(personId, datum);
    if (!tagSoll) continue;
    sollTage++;
    if (abwesenheitAm(personId, datum)) abwesendTage++;
    else soll += tagSoll;
  }
  if (sollTage && abwesendTage === sollTage) return { abwesend: true, anteil: null };
  return { abwesend: false, anteil: soll ? projektMinuten / soll : null };
}

function auslastungPersonen() {
  return Z.personen.filter(p => p.id !== 'ak' && p.id !== 'cw');
}

function auslastungWochen() {
  const aktuell = montagDerWoche(heute());
  return [-3, -2, -1, 0].map(i => plusTage(aktuell, i * 7));
}

function durchschnittAuslastung() {
  const werte = [];
  for (const person of auslastungPersonen()) {
    for (const montag of auslastungWochen()) {
      const wert = auslastung(person.id, montag);
      if (!wert.abwesend && wert.anteil !== null) werte.push(wert.anteil);
    }
  }
  return werte.length ? werte.reduce((s, w) => s + w, 0) / werte.length : 0;
}

// Monat

function monatsBereich(monat) {
  const von = monatsErster(monat);
  const letzter = monatsLetzter(monat);
  const laufend = letzter >= heute();
  return { von, bis: laufend ? heute() : letzter, laufend };
}

function absenzTage(personId, von, bis) {
  const tage = {};
  for (const datum of tageZwischen(von, bis)) {
    const abwesenheit = sollAm(personId, datum) ? abwesenheitAm(personId, datum) : null;
    if (abwesenheit) tage[abwesenheit.art] = (tage[abwesenheit.art] || 0) + 1;
  }
  return tage;
}

function monatsWerte(personId, monat) {
  const bereich = monatsBereich(monat);
  let soll = 0;
  let ist = 0;
  for (const datum of tageZwischen(bereich.von, bereich.bis)) {
    soll += sollAm(personId, datum);
    ist += istAm(personId, datum);
  }
  return {
    soll, ist, differenz: ist - soll,
    gleitzeit: gleitzeitBis(personId, bereich.bis),
    ueberzeit: ueberzeitZwischen(personId, bereich.von, monatsLetzter(monat)),
    absenzen: absenzTage(personId, bereich.von, bereich.bis),
    laufend: bereich.laufend
  };
}

function monatsWochen(personId, monat) {
  const bereich = monatsBereich(monat);
  const wochen = [];
  for (let montag = montagDerWoche(bereich.von); montag <= bereich.bis; montag = plusTage(montag, 7)) {
    const von = montag < bereich.von ? bereich.von : montag;
    const sonntag = plusTage(montag, 6);
    const bis = sonntag > bereich.bis ? bereich.bis : sonntag;
    let soll = 0;
    let ist = 0;
    for (const datum of tageZwischen(von, bis)) {
      soll += sollAm(personId, datum);
      ist += istAm(personId, datum);
    }
    if (soll || ist) wochen.push({ kw: kalenderwoche(montag), von, bis, soll, ist });
  }
  return wochen;
}

function visumVon(personId, monat) {
  return (Z.visa[monat] || {})[personId] || null;
}

function kannVisieren(monat) {
  return monatsLetzter(monat) < heute();
}

// CSV für die Lohnbuchhaltung: Trennzeichen ;, Stunden dezimal mit Punkt
function csvFuerMonat(monat) {
  const kopf = 'Personalnr;Name;Monat;Pensum;Soll_h;Ist_h;Differenz_h;Gleitzeit_h;Ueberzeit_h;'
    + 'Ferien_Rest;Ferien_Tage;Krankheit_Tage;Militaer_Tage;Weiterbildung_Tage';
  const zeilen = Z.personen.map(person => {
    const werte = monatsWerte(person.id, monat);
    const tage = werte.absenzen;
    return [
      person.nr, person.nachname + ' ' + person.vorname, monat, person.pensum,
      stundenDezimal(werte.soll), stundenDezimal(werte.ist), stundenDezimal(werte.differenz),
      stundenDezimal(werte.gleitzeit), stundenDezimal(werte.ueberzeit),
      ferienKonto(person.id).rest,
      tage.Ferien || 0,
      (tage.Krankheit || 0) + (tage.Unfall || 0),
      (tage['Militär'] || 0) + (tage.Zivilschutz || 0),
      tage.Weiterbildung || 0
    ].join(';');
  });
  return [kopf, ...zeilen].join('\r\n') + '\r\n';
}
