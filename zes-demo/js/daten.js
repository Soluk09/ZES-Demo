// Stammdaten, feste Tage und Generator für die Demodaten.
// Die Daten werden bei jedem Start gleich erzeugt (fester Seed, siehe SEED).

const DEMO_START_DATUM = '2026-12-11';
const DEMO_START_MINUTE = 14 * 60 + 35;
const DATEN_AB = '2026-10-19';
const SOLL_PRO_TAG = 8 * 60 + 24;
const WOCHE_MAX = 45 * 60;
const WOCHENDECKEL = 44 * 60 + 50;
// Seed so gewählt, dass die Budgetquoten auch nach dem Runden auf 10 h stimmen
// (P-2063 94 %, P-2072 26 %) und nur Patrick in KW 47 über 105 % ausgelastet ist.
const SEED = 4843;

const FEIERTAGE = {
  '2026-12-25': 'Weihnachten',
  '2026-12-26': 'Stephanstag',
  '2027-01-01': 'Neujahr'
};

const TAETIGKEITEN = ['Planung', 'Berechnung', 'Dokumentation', 'Baustelle', 'Besprechung',
  'Reisezeit', 'Administration', 'Weiterbildung'];
const ORTE = ['Büro', 'Homeoffice', 'Extern'];
const ABWESENHEITSARTEN = ['Ferien', 'Militär', 'Zivilschutz', 'Weiterbildung', 'Krankheit', 'Unfall', 'Andere'];
const PROJEKTFARBEN = ['#2F6F98', '#56687E', '#8C7342', '#7FA7C4', '#B78497', '#8C7BB0', '#5E8F8B'];

const MO_FR = [0, 1, 2, 3, 4];

const PERSONEN = [
  { id: 'sm', nr: 1014, vorname: 'Sarah', nachname: 'Meier', funktion: 'Bauingenieurin', pensum: 100, tage: MO_FR,
    vorgesetzt: 'mb', homeoffice: true, mix: [['P-2041', 50], ['P-2063', 35], ['P-2068', 5], ['INT', 10]] },
  { id: 'jb', nr: 1022, vorname: 'Jonas', nachname: 'Baumann', funktion: 'Bauingenieur', pensum: 100, tage: MO_FR,
    vorgesetzt: 'mb', homeoffice: false, mix: [['P-2041', 55], ['P-2068', 35], ['INT', 10]] },
  { id: 'lf', nr: 1031, vorname: 'Lea', nachname: 'Frei', funktion: 'Zeichnerin', pensum: 80, tage: [0, 1, 2, 3],
    vorgesetzt: 'mb', homeoffice: true, mix: [['P-2041', 45], ['P-2057', 45], ['INT', 10]] },
  { id: 'mb', nr: 1008, vorname: 'Marco', nachname: 'Brunner', funktion: 'Projektleiter', pensum: 100, tage: MO_FR,
    vorgesetzt: 'ak', homeoffice: false, mix: [['P-2041', 35], ['P-2063', 32], ['INT', 33]] },
  { id: 'pw', nr: 1027, vorname: 'Patrick', nachname: 'Widmer', funktion: 'Bauingenieur', pensum: 100, tage: MO_FR,
    vorgesetzt: 'mb', homeoffice: false, mix: [['P-2063', 40], ['P-2068', 40], ['P-2041', 15], ['INT', 5]],
    mehrMinuten: 15 },
  { id: 'rs', nr: 1011, vorname: 'Reto', nachname: 'Schmid', funktion: 'Projektleiter', pensum: 100, tage: MO_FR,
    vorgesetzt: 'ak', homeoffice: false, mix: [['P-2068', 60], ['P-2075', 25], ['INT', 15]] },
  { id: 'sg', nr: 1035, vorname: 'Selina', nachname: 'Gerber', funktion: 'Zeichnerin', pensum: 60, tage: [0, 1, 2],
    vorgesetzt: 'mb', homeoffice: false, mix: [['P-2057', 70], ['INT', 30]] },
  { id: 'dz', nr: 1019, vorname: 'David', nachname: 'Zürcher', funktion: 'Bauingenieur', pensum: 100, tage: MO_FR,
    vorgesetzt: 'mb', homeoffice: false, mix: [['P-2057', 60], ['P-2072', 15], ['P-2068', 15], ['INT', 10]] },
  { id: 'nh', nr: 1005, vorname: 'Nina', nachname: 'Huber', funktion: 'Projektleiterin', pensum: 100, tage: MO_FR,
    vorgesetzt: 'ak', homeoffice: true, mix: [['P-2057', 45], ['P-2072', 15], ['INT', 40]] },
  { id: 'ak', nr: 1002, vorname: 'Andrea', nachname: 'Kälin', funktion: 'Entwicklungsleiterin', pensum: 100, tage: MO_FR,
    vorgesetzt: null, homeoffice: false, mix: [['INT', 100]] },
  { id: 'cw', nr: 1012, vorname: 'Claudia', nachname: 'Wyss', funktion: 'Personalbüro', pensum: 80, tage: [0, 1, 2, 3],
    vorgesetzt: 'ak', homeoffice: true, mix: [['INT', 100]] }
];

// Die vier Benutzer der Vorführung mit ihrer Navigation
const BENUTZER = [
  { taste: '1', person: 'sm', rolle: 'Mitarbeiterin', ansichten: ['heute', 'woche', 'abwesenheiten', 'monat'] },
  { taste: '2', person: 'mb', rolle: 'Projektleiter', ansichten: ['projekte', 'heute', 'woche', 'abwesenheiten'] },
  { taste: '3', person: 'ak', rolle: 'Entwicklungsleitung', ansichten: ['uebersicht', 'auslastung'] },
  { taste: '4', person: 'cw', rolle: 'Personalbüro', ansichten: ['monatsauswertung', 'absenzen', 'stammdaten'] }
];

// vortrag = Stunden vor dem 19.10., quote = Budgetverbrauch beim Start
const PROJEKTE = [
  { nr: 'P-2041', name: 'Thurbrücke Instandsetzung', leitung: 'mb', farbe: '#2F6F98', start: null,
    taetigkeiten: ['Berechnung', 'Planung', 'Dokumentation', 'Baustelle', 'Besprechung'], vortrag: 140, quote: 0.76 },
  { nr: 'P-2063', name: 'Werkhalle Wil Tragwerk', leitung: 'mb', farbe: '#56687E', start: null,
    taetigkeiten: ['Planung', 'Berechnung', 'Besprechung'], vortrag: 30, quote: 0.95 },
  { nr: 'P-2057', name: 'Schulhaus Gossau Erweiterung', leitung: 'nh', farbe: '#8C7342', start: null,
    taetigkeiten: ['Planung', 'Berechnung', 'Dokumentation', 'Besprechung'], vortrag: 80, quote: 0.55 },
  { nr: 'P-2068', name: 'Überbauung Rorschach Statik', leitung: 'rs', farbe: '#7FA7C4', start: null,
    taetigkeiten: ['Berechnung', 'Planung', 'Besprechung', 'Baustelle'], vortrag: 180, quote: 1.04 },
  { nr: 'P-2072', name: 'Kantonsstrasse Lärmschutz', leitung: 'nh', farbe: '#B78497', start: '2026-11-23',
    taetigkeiten: ['Planung', 'Berechnung', 'Besprechung'], vortrag: 0, quote: 0.26 },
  { nr: 'P-2075', name: 'Sporthalle Flawil Vorprojekt', leitung: 'rs', farbe: '#8C7BB0', start: '2026-12-07',
    taetigkeiten: ['Planung', 'Besprechung'], vortrag: 0, quote: 0.05 },
  { nr: 'INT', name: 'Intern', leitung: null, farbe: '#AAB4BF', start: null,
    taetigkeiten: ['Administration', 'Besprechung', 'Weiterbildung'], vortrag: 0, quote: null }
];

// [Person, Art, Von, Bis, Status, Bemerkung]
const ABWESENHEITEN_START = [
  ['sm', 'Krankheit', '2026-02-03', '2026-02-03', 'erfasst', ''],
  ['sm', 'Ferien', '2026-07-13', '2026-07-24', 'bewilligt', ''],
  ['sm', 'Ferien', '2026-10-06', '2026-10-09', 'bewilligt', ''],
  ['sm', 'Weiterbildung', '2026-11-12', '2026-11-12', 'bewilligt', 'SIA-Kurs'],
  ['jb', 'Ferien', '2026-08-03', '2026-08-14', 'bewilligt', ''],
  ['jb', 'Ferien', '2026-10-26', '2026-10-30', 'bewilligt', ''],
  ['jb', 'Ferien', '2026-12-14', '2026-12-18', 'bewilligt', ''],
  ['lf', 'Ferien', '2026-07-20', '2026-07-30', 'bewilligt', ''],
  ['lf', 'Krankheit', '2026-11-09', '2026-11-10', 'erfasst', ''],
  ['mb', 'Ferien', '2026-08-10', '2026-08-21', 'bewilligt', ''],
  ['mb', 'Ferien', '2026-12-28', '2026-12-31', 'bewilligt', ''],
  ['pw', 'Ferien', '2026-09-07', '2026-09-25', 'bewilligt', ''],
  ['rs', 'Ferien', '2026-06-29', '2026-07-17', 'bewilligt', ''],
  ['rs', 'Ferien', '2026-12-28', '2027-01-08', 'bewilligt', ''],
  ['sg', 'Ferien', '2026-11-16', '2026-11-20', 'bewilligt', ''],
  ['dz', 'Ferien', '2026-04-06', '2026-04-17', 'bewilligt', ''],
  ['dz', 'Militär', '2026-11-23', '2026-11-27', 'bewilligt', 'WK'],
  ['nh', 'Ferien', '2026-10-12', '2026-10-23', 'bewilligt', ''],
  ['ak', 'Ferien', '2026-12-21', '2027-01-01', 'bewilligt', ''],
  ['cw', 'Ferien', '2026-11-02', '2026-11-03', 'bewilligt', '']
];

// Feste Tage, passend zum Papier-Stundenzettel. Ort leer = Büro.
// [Person, Datum, [[Von, Bis, Projekt, Tätigkeit, Ort, Bemerkung, mobil], ...]]
const FESTE_TAGE = [
  ['sm', '2026-12-07', [
    ['07:30', '09:45', 'P-2041', 'Berechnung', '', 'Nachweis Fahrbahnplatte'],
    ['10:00', '12:15', 'P-2041', 'Berechnung', '', 'Nachweis Fahrbahnplatte'],
    ['13:00', '16:25', 'P-2063', 'Planung', '', 'Schalungspläne Halle'],
    ['16:25', '17:10', 'INT', 'Administration', '', 'Mails, Ablage']
  ]],
  ['sm', '2026-12-08', [
    ['07:45', '10:45', 'P-2041', 'Berechnung', '', ''],
    ['11:00', '12:30', 'P-2041', 'Dokumentation', '', 'Bericht Zustandserfassung'],
    ['13:00', '15:45', 'P-2063', 'Planung', 'Homeoffice', ''],
    ['15:45', '16:45', 'INT', 'Administration', 'Homeoffice', 'Teamsitzung']
  ]],
  ['sm', '2026-12-09', [
    ['07:15', '09:30', 'P-2041', 'Berechnung', '', ''],
    ['09:45', '13:15', 'P-2041', 'Baustelle', 'Extern', 'Bauaufnahme Widerlager', true],
    ['13:45', '16:05', 'P-2063', 'Planung', '', ''],
    ['16:05', '17:05', 'INT', 'Administration', '', '']
  ]],
  ['sm', '2026-12-10', [
    ['08:25', '10:25', 'P-2041', 'Dokumentation', '', 'Bericht Zustandserfassung'],
    ['10:40', '13:10', 'P-2063', 'Planung', '', ''],
    ['13:45', '15:30', 'P-2063', 'Planung', '', ''],
    ['15:30', '17:00', 'P-2068', 'Besprechung', '', 'Koordination Architekt'],
    ['17:00', '17:45', 'INT', 'Administration', '', '']
  ]],
  ['sm', '2026-12-11', [
    ['07:32', '09:50', 'P-2041', 'Berechnung', '', 'Nachweis Fahrbahnplatte'],
    ['10:05', '12:00', 'P-2063', 'Planung', '', 'Bewehrung Fundamente'],
    ['12:45', '13:30', 'INT', 'Administration', '', 'Teamsitzung']
  ]],
  ['jb', '2026-12-10', [
    ['07:20', '09:30', 'P-2068', 'Berechnung', '', ''],
    ['09:45', '13:45', 'P-2041', 'Baustelle', 'Extern', 'Bauaufnahme Lager', true],
    ['14:30', '16:45', 'P-2041', 'Dokumentation', '', '']
  ]],
  ['lf', '2026-12-10', [
    ['07:30', '10:00', 'P-2057', 'Planung', '', ''],
    ['10:15', '12:15', 'P-2057', 'Berechnung', '', ''],
    ['13:00', '16:15', 'P-2041', 'Planung', '', 'Bewehrungspläne Achse 3']
  ]],
  ['lf', '2026-11-25', [
    ['07:30', '11:40', 'P-2057', 'Planung', '', ''],
    ['11:55', '15:25', 'P-2041', 'Planung', '', '']
  ]],
  ['rs', '2026-11-17', [
    ['09:00', '12:00', 'P-2068', 'Berechnung', '', ''],
    ['13:00', '17:00', 'P-2068', 'Planung', '', ''],
    ['19:30', '22:15', 'P-2068', 'Berechnung', 'Homeoffice', 'Nachweis Erdbeben, Abgabe']
  ]],
  ['rs', '2026-11-18', [
    ['07:45', '10:00', 'P-2068', 'Besprechung', '', 'Projektsitzung'],
    ['10:15', '12:00', 'P-2068', 'Planung', '', ''],
    ['12:45', '16:30', 'P-2068', 'Berechnung', '', '']
  ]]
];

// Patrick in KW 47: genau diese Arbeitszeit, ohne Wochendeckel
const PATRICK_KW47 = {
  '2026-11-16': 9 * 60 + 30,
  '2026-11-17': 9 * 60 + 45,
  '2026-11-18': 9 * 60 + 15,
  '2026-11-19': 9 * 60 + 30,
  '2026-11-20': 9 * 60 + 15
};

// Sarahs Arbeitszeit pro Tag im November und Anfang Dezember, passend zur Monatsansicht:
// KW 45 44:10, KW 46 42:25 (mit Weiterbildung), KW 47 43:20, KW 48 42:55, 30.11. 8:44, Saldo Ende November +5:46
const SARAH_ARBEIT = {
  '2026-11-02': '8:50', '2026-11-03': '9:05', '2026-11-04': '8:40', '2026-11-05': '9:00', '2026-11-06': '8:35',
  '2026-11-09': '8:30', '2026-11-10': '8:35', '2026-11-11': '8:25', '2026-11-13': '8:31',
  '2026-11-16': '8:45', '2026-11-17': '8:40', '2026-11-18': '8:55', '2026-11-19': '8:30', '2026-11-20': '8:30',
  '2026-11-23': '8:40', '2026-11-24': '8:30', '2026-11-25': '8:45', '2026-11-26': '8:25', '2026-11-27': '8:35',
  '2026-11-30': '8:44', '2026-12-01': '8:25', '2026-12-02': '8:30', '2026-12-03': '8:20', '2026-12-04': '8:26'
};

const BEMERKUNGEN = {
  Berechnung: ['Nachweis Fahrbahnplatte', 'Statik Dachträger', 'Bemessung Stützen', 'Erdbebennachweis', 'Lastannahmen'],
  Planung: ['Bewehrungspläne', 'Schalungspläne', 'Details Anschlüsse', 'Plankontrolle'],
  Dokumentation: ['Technischer Bericht', 'Protokoll', 'Nutzungsvereinbarung'],
  Baustelle: ['Bauaufnahme', 'Begehung mit Bauleitung', 'Kontrolle Bewehrung'],
  Besprechung: ['Koordination Architekt', 'Projektsitzung', 'Telefon Bauherrschaft'],
  Administration: ['Mails', 'Ablage', 'Teamsitzung', 'Offerte']
};

// Gleitzeitsaldo am Stichtag, danach wird der Übertrag berechnet
const SALDO_ZIEL = {
  sm: ['+6:45', '2026-12-10'],
  jb: ['+14:05', '2026-11-30'],
  lf: ['+2:10', '2026-11-30'],
  mb: ['+9:40', '2026-11-30'],
  pw: ['+22:40', '2026-11-30'],
  rs: ['+18:30', '2026-11-30'],
  sg: ['-3:15', '2026-11-30'],
  dz: ['+1:20', '2026-11-30'],
  nh: ['+4:00', '2026-11-30'],
  ak: ['+12:00', '2026-11-30'],
  cw: ['+1:30', '2026-11-30']
};

const UEBERZEIT_VORTRAG = { pw: 30 * 60, rs: 36 * 60 };
const VISIERT_NOVEMBER = ['jb', 'lf', 'mb', 'rs', 'sg', 'nh', 'ak', 'cw'];

const LAUFEND_START = {
  datum: '2026-12-11', von: 13 * 60 + 30, projekt: 'P-2041', taetigkeit: 'Baustelle',
  ort: 'Extern', bemerkung: 'Begehung Widerlager', mobil: true
};

const HEUTE_BLOCKSTART_VOR = 14 * 60 + 15;
const HEUTE_SPAETESTENS_BIS = 14 * 60 + 28;

function erzeugeDemodaten() {
  const zufall = mulberry32(SEED);
  const daten = {
    personen: PERSONEN.map(p => ({ ...p })),
    projekte: PROJEKTE.map(p => ({ ...p, budget: 0 })),
    abwesenheiten: ABWESENHEITEN_START.map(([person, art, von, bis, status, bemerkung], i) =>
      ({ id: i + 1, person, art, von, bis, status, bemerkung, stellvertretung: null })),
    buchungen: [],
    laufend: { sm: { ...LAUFEND_START } },
    uebertrag: {},
    ueberzeitVortrag: { ...UEBERZEIT_VORTRAG },
    visa: { '2026-11': {} },
    uebergaben: [{ monat: '2026-10', datum: '2026-11-02' }],
    naechsteId: 1
  };
  const festeMinuten = festeTageEintragen(daten);
  for (const person of daten.personen) {
    for (let montag = DATEN_AB; montag <= DEMO_START_DATUM; montag = plusTage(montag, 7)) {
      generiereWoche(daten, person, montag, zufall, festeMinuten);
    }
  }
  for (const id of VISIERT_NOVEMBER) daten.visa['2026-11'][id] = '2026-12-01';
  return daten;
}

function neueBuchung(daten, werte) {
  const buchung = { id: daten.naechsteId++, ...werte };
  daten.buchungen.push(buchung);
  return buchung;
}

// Trägt die festen Tage ein und liefert pro Person und Tag die gebuchten Minuten.
function festeTageEintragen(daten) {
  const minuten = {};
  for (const [person, datum, zeilen] of FESTE_TAGE) {
    let summe = 0;
    for (const [von, bis, projekt, taetigkeit, ort, bemerkung, mobil] of zeilen) {
      const b = neueBuchung(daten, {
        person, datum, von: zeitAusText(von), bis: zeitAusText(bis), projekt, taetigkeit,
        ort: ort || 'Büro', bemerkung: bemerkung || '', mobil: Boolean(mobil)
      });
      summe += b.bis - b.von;
    }
    minuten[person + '|' + datum] = summe;
  }
  return minuten;
}

function wirdGeneriert(daten, person, datum) {
  if (!person.tage.includes(wochentag(datum)) || FEIERTAGE[datum]) return false;
  return !daten.abwesenheiten.some(a => a.person === person.id && a.von <= datum && datum <= a.bis
    && (a.status === 'bewilligt' || a.status === 'erfasst'));
}

function generiereWoche(daten, person, montag, zufall, festeMinuten) {
  const patrickKw47 = person.id === 'pw' && montag === '2026-11-16';
  const tage = [];
  let festeSumme = 0;
  for (let i = 0; i < 7; i++) {
    const datum = plusTage(montag, i);
    if (datum > DEMO_START_DATUM) break;
    const fest = festeMinuten[person.id + '|' + datum];
    if (fest !== undefined) {
      festeSumme += fest;
      continue;
    }
    if (!wirdGeneriert(daten, person, datum)) continue;
    const beginn = 7 * 60 + 5 * zufallGanz(zufall, 0, 13);
    let ziel = SOLL_PRO_TAG + 5 * zufallGanz(zufall, -4, 8) + (person.mehrMinuten || 0);
    if (patrickKw47) ziel = PATRICK_KW47[datum];
    let arbeit = Math.round(ziel / 5) * 5;
    if (person.id === 'sm' && SARAH_ARBEIT[datum]) arbeit = zeitAusText(SARAH_ARBEIT[datum]);
    tage.push({ datum, beginn, arbeit });
  }
  if (!patrickKw47) wochendeckelAnwenden(tage, festeSumme);
  for (const tag of tage) generiereTag(daten, person, tag, zufall);
}

// Höchstens 44:50 h pro Woche: der letzte Tag wird gekürzt, aber nicht unter 4 h.
function wochendeckelAnwenden(tage, festeSumme) {
  if (!tage.length) return;
  const zuViel = festeSumme + tage.reduce((s, t) => s + t.arbeit, 0) - WOCHENDECKEL;
  if (zuViel <= 0) return;
  const letzter = tage[tage.length - 1];
  letzter.arbeit = Math.max(4 * 60, letzter.arbeit - zuViel);
}

function generiereTag(daten, person, tag, zufall) {
  const roh = [27, 23, 28, 22].map(anteil => anteil + zufall() * 8 - 4);
  const rohSumme = roh.reduce((s, a) => s + a, 0);
  const laengen = roh.slice(0, 3).map(a => Math.round(tag.arbeit * a / rohSumme / 5) * 5);
  laengen.push(tag.arbeit - laengen.reduce((s, l) => s + l, 0));

  const mittag = tag.arbeit > 9 * 60 ? (zufall() < 0.5 ? 45 : 60) : 30 + 5 * zufallGanz(zufall, 0, 3);
  const pauseDanach = [15, mittag, 0, 0];
  const homeofficeTag = person.homeoffice && zufall() < 0.3;

  const bloecke = [];
  let zeit = tag.beginn;
  laengen.forEach((laenge, i) => {
    bloecke.push(erzeugeBlock(daten, person, tag.datum, zeit, laenge, homeofficeTag, zufall));
    zeit += laenge + pauseDanach[i];
  });
  zusammenlegen(bloecke);
  if (tag.datum === DEMO_START_DATUM) heuteAbschneiden(bloecke);
  for (const block of bloecke) neueBuchung(daten, { person: person.id, datum: tag.datum, ...block });
}

function erzeugeBlock(daten, person, datum, von, laenge, homeofficeTag, zufall) {
  const projekt = waehleProjekt(daten, person, datum, zufall);
  const taetigkeit = waehleTaetigkeit(projekt, zufall);
  const baustelle = taetigkeit === 'Baustelle';
  const mobil = baustelle && zufall() < 0.8;
  const liste = BEMERKUNGEN[taetigkeit];
  const bemerkung = liste && zufall() < 0.5 ? liste[zufallGanz(zufall, 0, liste.length - 1)] : '';
  const ort = baustelle ? 'Extern' : (homeofficeTag ? 'Homeoffice' : 'Büro');
  return { von, bis: von + laenge, projekt: projekt.nr, taetigkeit, ort, bemerkung, mobil };
}

function waehleProjekt(daten, person, datum, zufall) {
  const moeglich = person.mix.filter(([nr]) => {
    const projekt = daten.projekte.find(p => p.nr === nr);
    return !projekt.start || projekt.start <= datum;
  });
  const nr = zufallGewichtet(zufall, moeglich);
  return daten.projekte.find(p => p.nr === nr);
}

// Frühere Tätigkeiten in der Liste des Projekts sind wahrscheinlicher.
function waehleTaetigkeit(projekt, zufall) {
  return zufallGewichtet(zufall, projekt.taetigkeiten.map((t, i) => [t, Math.pow(0.6, i)]));
}

function zusammenlegen(bloecke) {
  for (let i = bloecke.length - 1; i > 0; i--) {
    const vorher = bloecke[i - 1];
    const block = bloecke[i];
    if (vorher.bis === block.von && vorher.projekt === block.projekt && vorher.taetigkeit === block.taetigkeit) {
      vorher.bis = block.bis;
      vorher.bemerkung = vorher.bemerkung || block.bemerkung;
      vorher.mobil = vorher.mobil || block.mobil;
      bloecke.splice(i, 1);
    }
  }
}

// Heute (ausser Sarah): nur Blöcke, die vor 14:15 beginnen, spätestens um 14:28 abgeschnitten
function heuteAbschneiden(bloecke) {
  for (let i = bloecke.length - 1; i >= 0; i--) {
    if (bloecke[i].von >= HEUTE_BLOCKSTART_VOR) bloecke.splice(i, 1);
    else bloecke[i].bis = Math.min(bloecke[i].bis, HEUTE_SPAETESTENS_BIS);
  }
}

// Budgets und Gleitzeit-Übertrag so setzen, dass die Werte beim Start stimmen.
// Läuft nach dem Aufbau des Zustands, weil die Regeln aus regeln.js gebraucht werden.
function kalibrieren() {
  for (const projekt of Z.projekte) {
    if (!projekt.quote) continue;
    projekt.budget = Math.round(projektGebucht(projekt.nr) / 60 / projekt.quote / 10) * 10;
  }
  for (const [id, [saldo, stichtag]] of Object.entries(SALDO_ZIEL)) {
    Z.uebertrag[id] = 0;
    Z.uebertrag[id] = minutenAusText(saldo) - gleitzeitBis(id, stichtag);
  }
}
