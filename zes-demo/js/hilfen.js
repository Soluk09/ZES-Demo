// Hilfsfunktionen für Datum, Zeit und Formatierung.
// Ein Datum ist überall ein Text im Format 'JJJJ-MM-TT', eine Uhrzeit eine Zahl in Minuten ab Mitternacht.

const TAG_MS = 86400000;
const WOCHENTAGE_KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WOCHENTAGE_LANG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August',
  'September', 'Oktober', 'November', 'Dezember'];

// Gerechnet wird in UTC, damit die Sommerzeit keine Tage verschiebt.
function tagNr(datum) {
  const [jahr, monat, tag] = datum.split('-').map(Number);
  return Math.round(Date.UTC(jahr, monat - 1, tag) / TAG_MS);
}

function datumAusNr(nr) {
  return new Date(nr * TAG_MS).toISOString().slice(0, 10);
}

function plusTage(datum, anzahl) {
  return datumAusNr(tagNr(datum) + anzahl);
}

function tageZwischen(von, bis) {
  const tage = [];
  for (let nr = tagNr(von); nr <= tagNr(bis); nr++) tage.push(datumAusNr(nr));
  return tage;
}

// 0 = Montag, 6 = Sonntag
function wochentag(datum) {
  return (new Date(tagNr(datum) * TAG_MS).getUTCDay() + 6) % 7;
}

function montagDerWoche(datum) {
  return plusTage(datum, -wochentag(datum));
}

function kalenderwoche(datum) {
  const donnerstag = plusTage(datum, 3 - wochentag(datum));
  const neujahr = donnerstag.slice(0, 4) + '-01-01';
  return Math.floor((tagNr(donnerstag) - tagNr(neujahr)) / 7) + 1;
}

function monatVon(datum) {
  return datum.slice(0, 7);
}

function monatsErster(monat) {
  return monat + '-01';
}

function monatsLetzter(monat) {
  const [jahr, mon] = monat.split('-').map(Number);
  return datumAusNr(Math.round(Date.UTC(jahr, mon, 0) / TAG_MS));
}

function plusMonate(monat, anzahl) {
  const [jahr, mon] = monat.split('-').map(Number);
  const index = jahr * 12 + (mon - 1) + anzahl;
  return Math.floor(index / 12) + '-' + zweistellig(index % 12 + 1);
}

// Demo-Uhr: startet an einem festen Zeitpunkt und läuft danach in Echtzeit.
const demoUhr = { echtStart: 0, startTag: 0, startSekunde: 0 };

function uhrStellen(datum, minute) {
  demoUhr.echtStart = Date.now();
  demoUhr.startTag = tagNr(datum);
  demoUhr.startSekunde = minute * 60;
}

function demoSekunden() {
  return demoUhr.startSekunde + (Date.now() - demoUhr.echtStart) / 1000;
}

function heute() {
  return datumAusNr(demoUhr.startTag + Math.floor(demoSekunden() / 86400));
}

function jetztSekunde() {
  return demoSekunden() % 86400;
}

function jetztMinute() {
  return Math.floor(jetztSekunde() / 60);
}

function zweistellig(zahl) {
  return String(zahl).padStart(2, '0');
}

// Dauer als h:mm, negativ mit Bindestrich
function dauer(minuten) {
  const gerundet = Math.round(minuten);
  const betrag = Math.abs(gerundet);
  const text = Math.floor(betrag / 60) + ':' + zweistellig(betrag % 60);
  return gerundet < 0 ? '-' + text : text;
}

// Saldo mit Vorzeichen: +6:45, -0:09, 0:00
function saldoText(minuten) {
  const gerundet = Math.round(minuten);
  return gerundet > 0 ? '+' + dauer(gerundet) : dauer(gerundet);
}

function dauerSekunden(sekunden) {
  const s = Math.max(0, Math.floor(sekunden));
  return Math.floor(s / 3600) + ':' + zweistellig(Math.floor(s / 60) % 60) + ':' + zweistellig(s % 60);
}

function uhrzeit(minuten) {
  return zweistellig(Math.floor(minuten / 60)) + ':' + zweistellig(minuten % 60);
}

function zeitbereich(von, bis) {
  return uhrzeit(von) + ' - ' + uhrzeit(bis);
}

function zeitAusText(text) {
  const treffer = /^(\d{1,2}):(\d{2})$/.exec(text || '');
  if (!treffer) return null;
  const stunden = Number(treffer[1]);
  const minuten = Number(treffer[2]);
  if (stunden > 23 || minuten > 59) return null;
  return stunden * 60 + minuten;
}

function minutenAusText(text) {
  const negativ = text.startsWith('-');
  const [h, m] = text.replace(/^[+-]/, '').split(':').map(Number);
  const minuten = h * 60 + m;
  return negativ ? -minuten : minuten;
}

// 11.12.2026
function datumLang(datum) {
  const [jahr, monat, tag] = datum.split('-');
  return tag + '.' + monat + '.' + jahr;
}

// 9.12.
function datumKurz(datum) {
  const [, monat, tag] = datum.split('-').map(Number);
  return tag + '.' + monat + '.';
}

// 9.12.2026
function datumKurzJahr(datum) {
  return datumKurz(datum) + datum.slice(0, 4);
}

// Fr 11.12.
function tagKurz(datum) {
  return WOCHENTAGE_KURZ[wochentag(datum)] + ' ' + datumKurz(datum);
}

function wochentagName(datum) {
  return WOCHENTAGE_LANG[wochentag(datum)];
}

// Freitag, 11. Dezember 2026
function datumText(datum) {
  const [jahr, monat, tag] = datum.split('-').map(Number);
  return wochentagName(datum) + ', ' + tag + '. ' + MONATE[monat - 1] + ' ' + jahr;
}

function monatText(monat) {
  const [jahr, mon] = monat.split('-').map(Number);
  return MONATE[mon - 1] + ' ' + jahr;
}

// 21.12. - 31.12.2026 oder 12.11.2026; ohne Jahr: 21.12. - 31.12.
function zeitraumText(von, bis, mitJahr) {
  const ende = mitJahr ? datumKurzJahr(bis) : datumKurz(bis);
  return von === bis ? ende : datumKurz(von) + ' - ' + ende;
}

function prozentText(anteil) {
  return Math.round(anteil * 100) + ' %';
}

function stundenDezimal(minuten) {
  return (Math.round(minuten * 100 / 60) / 100).toFixed(2);
}

function mehrzahl(anzahl, einzahl, plural) {
  return anzahl + ' ' + (anzahl === 1 ? einzahl : plural);
}

function aufzaehlung(teile) {
  if (teile.length < 2) return teile.join('');
  return teile.slice(0, -1).join(', ') + ' und ' + teile[teile.length - 1];
}

function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, zeichen => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[zeichen]));
}

// Helligkeit nach 0.299 R + 0.587 G + 0.114 B entscheidet über dunkle oder weisse Schrift.
function textFarbeAuf(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 140 ? '#13202C' : '#FFFFFF';
}

// Deterministischer Zufallsgenerator, damit die Demodaten immer gleich sind.
function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function zufallGanz(zufall, min, max) {
  return min + Math.floor(zufall() * (max - min + 1));
}

// eintraege: [[wert, gewicht], ...]
function zufallGewichtet(zufall, eintraege) {
  const summe = eintraege.reduce((s, eintrag) => s + eintrag[1], 0);
  let rest = zufall() * summe;
  for (const [wert, gewicht] of eintraege) {
    rest -= gewicht;
    if (rest < 0) return wert;
  }
  return eintraege[eintraege.length - 1][0];
}
