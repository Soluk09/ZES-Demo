# ZES Zeiterfassungssystem – Klick-Prototyp

Auftrag für Claude Code. Diese Datei beschreibt vollständig, was der Prototyp können muss. Die Bilder im Ordner `screenshots/` zeigen, wie er aussehen soll.

---

## 1. Worum es geht

- **Projekt:** Modul 306 (IT-Projekte abwickeln), Gruppe 3. Fiktive Firma **PlanWerk AG**, ein Ingenieurbüro mit rund 50 Mitarbeitenden.
- **Problem heute:** Die Arbeitszeit wird auf Papier-Stundenzetteln erfasst. Das Sekretariat tippt sie jeden Monat ab.
- **Lösung:** Das ZES erfasst die Zeit laufend direkt auf Projekte. Es verwaltet Gleitzeit und Abwesenheiten und liefert passende Auswertungen pro Rolle.
- **Zweck des Prototyps:** Vorführung an einem Marktplatz (Messestand) mit Laptop und Handy. Er ist ein klickbarer Prototyp mit Demodaten. Ein echtes System mit Datenbank ist er nicht.
- **Wichtigster Moment der Vorführung:** Ein Fehler auf dem Papier-Zettel (zu kurze Pause am Mittwoch) wird im ZES sofort markiert.

---

## 2. Technische Vorgaben

| Thema | Vorgabe |
|---|---|
| Technik | Reines HTML, CSS und JavaScript. Kein Framework, kein Build-Schritt, kein npm. |
| Start | Muss per **Doppelklick auf `index.html` offline** laufen (`file://`). |
| Skripte | **Kein `type="module"`**, weil ES-Module unter `file://` in Chrome blockiert werden. Klassische `<script>`-Tags in fester Reihenfolge. |
| Externe Quellen | Keine. Kein CDN, keine Google Fonts, keine Bilder aus dem Netz. Icons als Inline-SVG. |
| Daten | Alles im Speicher. Neu laden setzt die Demo zurück. Kein `localStorage` nötig. |
| Geräte | Laptop (ab 1024 px) und Handy (390 px). Aktuelle Versionen von Chrome, Edge und Safari. |
| Dunkelmodus | Über `prefers-color-scheme`. Alles muss in hell und dunkel lesbar sein. |

**Dateistruktur:**

```
zes-demo/
  index.html
  css/style.css
  js/hilfen.js      Datum, Zeit, Formatierung
  js/daten.js       Stammdaten, feste Tage, Generator für Demodaten
  js/regeln.js      Soll/Ist, Gleitzeit, Ferien, Arbeitsgesetz, Auslastung, Budget
  js/ansichten.js   eine Render-Funktion pro Ansicht
  js/app.js         Zustand, Klicks, Tastatur, Start
```

---

## 3. Aussehen und Stil (wichtig)

Der Prototyp soll aussehen wie echte Firmensoftware, **nicht wie eine KI-generierte Demo**.

**Oberfläche**
- Schrift: `"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif` (wie Windows 11). Zahlen mit `font-variant-numeric: tabular-nums`.
- Oben eine klassische **dunkle Menüleiste**:
  - links das Logo «ZES» und ein kleines Label «Demo»
  - daneben die Navigation, die aktive Seite mit einer Linie darunter
  - rechts das Benutzermenü
- Inhalt in schlichten weissen Boxen: 1 px Rahmen, Radius 6 px, keine Schatten. Schatten nur bei Dropdown und Dialog.
- **Nicht verwenden:**
  - Farbverläufe, Glas-Effekte, Neon
  - Emojis, Glitzer-Icons
  - grosse Hero-Bereiche
  - Animationen (ausser der laufenden Uhr)
  - Platzhaltertexte wie «Lorem ipsum»
- Icons: einfache Linien-Icons als Inline-SVG (Strichstärke 2, `currentColor`).
- Texte: kurz und sachlich, Schweizer Rechtschreibung (**ss statt ß**), Höflichkeitsform «Sie».
- Formate:
  - Dauer als `h:mm` (z. B. `8:24`)
  - Uhrzeit `hh:mm`
  - Zeitbereich `07:32 - 09:50`
  - negative Werte mit Bindestrich `-0:09`, positive Saldi mit `+`
  - Datum `11.12.2026`, kurz `Fr 11.12.`
  - Prozent `76 %`

**Farben** (aus dem ZES-Logo)

| Zweck | Hell | Dunkel |
|---|---|---|
| Hintergrund | `#F2F4F6` | `#10151B` |
| Box | `#FFFFFF` | `#182029` |
| Box hinterlegt | `#F7F9FA` | `#1D2630` |
| Text | `#1D2630` | `#E3E8EC` |
| Text gedämpft | `#5B6773` | `#9AA5B0` |
| Linie | `#D7DCE1` | `#2C3743` |
| Linie fein | `#E8ECEF` | `#232C36` |
| Menüleiste / Navy | `#1E2A38` | `#1E2A38` |
| Primär (Blau) | `#2F6F98` | `#5B9BC6` |
| Primär hell | `#E2ECF3` | `#1D3242` |
| Warnung (Text) | `#AD3C14` | `#EF8A62` |
| Warnung hell | `#FBEDE5` | `#38221A` |
| Stopp-Knopf | `#C0461B` (weisse Schrift) | gleich |

Logo: drei Reihen kleiner Blöcke, auf der Menüleiste in Weiss, `#5B9BC6` und `#8D99A6`. Eine Reihe enthält einen Block mit Rahmen statt Füllung. So sieht das Logo aus:
- Reihe 1: 13, 9, 6 px
- Reihe 2: 7, 16 px und ein Rahmen-Block mit 5 px
- Reihe 3: 18, 12 px
- je 6 px hoch, 2 px Abstand

**Code**
- Sprechende Namen; deutsche Fachbegriffe sind erwünscht (`buchungen`, `abwesenheiten`, `saldo`).
- Kurze Funktionen, eine Aufgabe pro Funktion.
- Kommentare nur wo nötig, kurz und normal formuliert. **Keine Banner-Kommentare** (`// ======`), keine JSDoc-Flut, keine Emojis.
- Werte aus Eingaben immer escapen, bevor sie ins HTML kommen.

---

## 4. Demo-Uhr

- Die Demo startet **immer am Freitag, 11.12.2026 um 14:35** und läuft danach in Echtzeit weiter.
- Grund: Die Daten der KW 50 müssen zum Papier-Stundenzettel passen, den das Team am Stand zeigt.
- Demodaten gibt es ab **Montag, 19.10.2026** (KW 43).
- Feiertage: 25.12.2026 Weihnachten, 26.12.2026 Stephanstag, 01.01.2027 Neujahr.

---

## 5. Rollen und Benutzer

Es gibt kein Login. Oben rechts ist ein **Benutzermenü** («Angemeldet als»). Zusätzlich wechseln die **Tasten 1 bis 4** den Benutzer, ausser wenn ein Eingabefeld aktiv oder ein Dialog offen ist.

| Taste | Benutzer | Rolle | Navigation (Reihenfolge) |
|---|---|---|---|
| 1 | Sarah Meier | Mitarbeiterin | Heute, Woche, Abwesenheiten, Monat |
| 2 | Marco Brunner | Projektleiter | Projekte, Heute, Woche, Abwesenheiten |
| 3 | Andrea Kälin | Entwicklungsleitung | Übersicht, Auslastung |
| 4 | Claudia Wyss | Personalbüro | Monatsauswertung, Absenzen, Stammdaten |

- Jeder Benutzer merkt sich seine zuletzt offene Ansicht.
- Beim Wechsel erscheint ein Hinweis unten in der Mitte, z. B. «Angemeldet als Marco Brunner, Projektleiter». Der Hinweis verschwindet nach 3 Sekunden.

**Benutzermenü enthält** (Screenshot `08_benutzermenue.png`):
- die 4 Benutzer mit Initialen-Avatar, Name, Rolle und Tastennummer; der aktive ist hinterlegt
- **Handy-Ansicht** ein/aus: nur auf breiten Bildschirmen sichtbar
- **Anforderungen einblenden/ausblenden:** zeigt kleine Tags wie `FA_01` bei den Überschriften (Screenshot `16_anforderungen_eingeblendet.png`)
- **Demo zurücksetzen:** Startzustand und Uhr wieder auf 14:35
- den Hinweis «Tasten 1 bis 4 wechseln den Benutzer.»

---

## 6. Ansichten

### 6.1 Heute (Mitarbeitende) – FA_01, FA_06, FA_07, FA_10
Screenshots: `01_heute.png`, `18_mobil_heute.png`, `21_dunkelmodus_heute.png`

- **Kopf:** «Heute», darunter «Freitag, 11. Dezember 2026, 14:35 Uhr» (die Uhr läuft mit). Rechts der Knopf «+ Zeit nachtragen».
- **Zeitmessung** (dunkle Box über die ganze Breite):
  - **Wenn sie läuft:**
    - Text «Läuft seit 13:30, gestartet auf dem Handy»
    - laufende Dauer gross als `h:mm:ss`, jede Sekunde aktualisiert
    - Projekt mit Farbpunkt, Nummer und Name; darunter «Tätigkeit, Ort, Bemerkung»
    - Knöpfe **Stopp** (orange-rot) und **Wechseln**
  - **Wenn sie nicht läuft:**
    - Text «Keine Zeitmessung aktiv» oder «Gestoppt um 14:52»
    - drei Auswahlfelder: Projekt, Tätigkeit, Ort (die letzte Auswahl ist vorbelegt)
    - Knopf **Start**
  - **Wechseln** zeigt die Auswahlfelder und die Knöpfe «Wechseln» und «Abbrechen». «Wechseln» stoppt die laufende Buchung und startet ohne Lücke die neue in derselben Minute.
- **Tagesbilanz** (Box links):
  - Ist gross, z. B. `6:03 h von 8:24 h Soll`; läuft live mit
  - Fortschrittsbalken
  - Prüfliste mit Haken oder Warnsymbol:
    - «Pausen 60 Min., nötig sind 15 Min.»
    - «Ruhezeit 13:47 h seit Do 10.12. 17:45, mind. 11 h»
    - «Arbeitsbeginn 07:32, Tagesrahmen max. 14 h»
  - Fussnote «Prüfung nach Arbeitsgesetz, Art. 15 und 15a»
- **Buchungen** (Box rechts):
  - Zeitleiste 07–18 Uhr: farbige Balken pro Buchung, Lücken für Pausen, die laufende Buchung schraffiert, eine rote Linie «jetzt» mit Uhrzeit
  - darunter eine Tabelle mit Zeit, Projekt, Tätigkeit (mit Bemerkung klein darunter), Ort (Handy-Symbol, wenn mobil erfasst), Dauer und einem Stift-Knopf zum Bearbeiten
  - die laufende Zeile hinterlegt, Zeit «13:30 - läuft», keine Bearbeitung
- **Saldi** (drei Kacheln):
  - Gleitzeitsaldo «Stand gestern Abend»
  - Ferien 2026 «Rest von 25, 14 bezogen»
  - Überzeit 2026 «höchstens 170 h pro Jahr»
- Wenn auf schmalem Bildschirm gestartet wird, erhält die Buchung das Merkmal «mobil».

### 6.2 Dialog «Zeit nachtragen» / «Buchung bearbeiten»
Screenshot: `04_dialog_zeit_nachtragen.png`

- **Felder:**
  - Datum (19.10.2026 bis heute)
  - Von, Bis (Zeitfelder)
  - Projekt (Auswahl mit allen Projekten, auch neu erfassten)
  - Tätigkeit
  - Ort
  - Bemerkung (max. 80 Zeichen)
- **Vorbelegung** bei neu: Datum heute, Von = Ende der letzten Buchung heute, Bis = +60 Min. (höchstens jetzt). Läuft eine Zeitmessung, bleiben Von und Bis leer.
- **Live-Prüfung** bei jeder Eingabe:
  - Fehler, die das Speichern sperren:
    - Datum ausserhalb des Bereichs
    - Von/Bis leer
    - Bis nicht nach Von
    - Bis in der Zukunft (heute)
    - Überschneidung mit einer anderen Buchung, auch mit der laufenden; Text z. B. «Überschneidet sich mit 13:30 - läuft (P-2041 Baustelle).»
  - Ohne Fehler:
    - «Dauer 0:40 h»
    - eine **Vorschau nach Arbeitsgesetz** für diesen Tag und den Folgetag. Beispiel: «9:45 h gearbeitet, aber nur 45 Min. Pause. Nötig sind 60 Min. ArG Art. 15». Die Vorschau ist eine Warnung und sperrt das Speichern nicht.
    - sonst «Pausen und Ruhezeit eingehalten.»
- **Knöpfe:** Löschen (nur beim Bearbeiten), Abbrechen, Speichern.
- Klick neben den Dialog oder Escape schliesst ihn.

### 6.3 Woche (Mitarbeitende) – FA_01, FA_04, FA_06
Screenshots: `02_woche.png`, `03_woche_tagdetail.png`, `19_mobil_woche.png`

- **Kopf:**
  - «Woche», darunter «KW 50, 7.12. bis 11.12.2026»
  - Pfeile vorherige/nächste Woche: von KW 43 bis eine Woche nach heute
  - «+ Zeit nachtragen»
- **Kacheln:**
  - Erfasst (`40:33 h von 42:00 h, Freitag läuft`, live)
  - Saldo Woche (nur abgeschlossene Tage)
  - Gleitzeitsaldo
  - Hinweise Arbeitsgesetz (Anzahl; die Kachel ist orange, wenn grösser als 0)
- **Wochenrapport** (der digitale Stundenzettel):
  - eine Zeile pro Kombination Projekt + Tätigkeit
  - Spalten Mo bis Fr und Total; leere Zellen als `-`
  - Handy-Symbol bei mobil erfassten Zellen; die laufende Zelle zählt live mit
  - eine Zeile «Abwesenheit» mit Art und Gutschrift, falls vorhanden
  - Fusszeilen:
    - Total
    - Soll
    - Differenz (heute: «läuft»; Zukunft: leer)
    - Pausen in Minuten
  - **Ein Tag mit Verstoss:** Spaltenkopf mit Warnsymbol in Orange, Pausen-Zelle orange hinterlegt.
  - Die Spaltenköpfe sind Knöpfe. Ein Klick öffnet darunter die **Tagesdetails**:
    - Zeitleiste
    - Buchungen mit Bearbeiten-Knopf
    - «Pausen: 09:30 - 09:45 (15 Min.), 13:15 - 13:45 (30 Min.). Gearbeitet 9:05 h.»
    - die Hinweise als orange Box
    - nochmals klicken oder das X schliesst die Details
- **Unten zwei Boxen:**
  - «Hinweise Arbeitsgesetz»: Liste mit Link auf den Tag, Text und Artikel
  - «Verteilung nach Projekt»: Balken mit Stunden
- **Handy:** Spaltenköpfe nur mit Wochentag (Mo, Di …), die Tabelle scrollt seitlich.

### 6.4 Abwesenheiten (Mitarbeitende) – FA_05
Screenshots: `05_abwesenheiten_antrag.png`, `06_abwesenheiten_beantragt.png`, `20_mobil_abwesenheiten.png`

- **Ferienkonto 2026:**
  - verfügbare Tage gross (Rest minus beantragt), «verfügbar von 25»
  - ein Balken in Segmenten: bezogen (Navy), geplant (Blau), beantragt (Hellblau), frei (Grau)
  - Legende mit Zahlen
- **Monatskalender:**
  - Spalten KW, Mo bis So, Monat vor/zurück (Start: Dezember 2026)
  - Wochenende grau
  - Feiertag grau hinterlegt mit Namen klein («Weihnachten»)
  - bewilligte Abwesenheit hellblau, beantragte hellblau schraffiert
  - heute mit blauem Rahmen
- **Neuer Antrag:**
  - Art: Ferien / Militär / Zivilschutz / Weiterbildung / Krankheit / Unfall / Andere
  - Von, Bis (Datumsfelder)
  - Stellvertretung: Kolleginnen und Kollegen mit derselben vorgesetzten Person oder «keine»
  - Bemerkung
  - eine **Live-Berechnung** in einer hellblauen Box:
    - «8 Arbeitstage»
    - «Wochenenden und 25.12. (Weihnachten) werden nicht angerechnet.»
    - «Ferien-Rest nach dem Antrag: 3 Tage»
  - Fehler, die das Einreichen sperren:
    - Bis vor Von
    - keine Arbeitstage im Zeitraum
    - Überschneidung mit bestehender Abwesenheit
    - zu wenig Ferientage
  - Text «Geht zur Bewilligung an Marco Brunner.» (vorgesetzte Person)
  - Knopf **Antrag einreichen**. Danach steht die Abwesenheit auf «beantragt» und das Formular wird geleert. Der Kalender springt auf den Monat des Antrags. Hinweis: «Antrag eingereicht, geht an Marco Brunner».
- **Meine Abwesenheiten:**
  - Tabelle mit Zeitraum, Art (Bemerkung klein), Tage, Status
  - Bei Krankheit statt Status: Schloss-Symbol und «für Vorgesetzte nicht sichtbar»
  - Bei «beantragt» der Knopf «Zurückziehen»
- **Startwert des Formulars:** Ferien, 21.12.2026 bis 31.12.2026, Stellvertretung Jonas Baumann.

### 6.5 Monat (Mitarbeitende) – FA_04, FA_10, FA_11
Screenshot: `07_monat.png`

- Auswahl November 2026 / Dezember 2026; Start ist November.
- Kacheln:
  - Soll («ganzer Monat» oder «bis heute»)
  - Ist («inkl. Abwesenheiten»)
  - Differenz
  - Gleitzeitsaldo (am Monatsende bzw. Stand jetzt)
- Tabelle «Wochen»: KW, Zeitraum im Monat, Soll, Ist, Differenz. Wochen ohne Soll und Ist weglassen. Darunter die Abwesenheiten im Monat.
- **Monat visieren:**
  - abgeschlossener Monat und noch offen: Knopf «November 2026 visieren»
  - danach «Visiert am 11.12.2026. Das Personalbüro kann abschliessen.»
  - laufender Monat: «Visieren ist nach Monatsende möglich.»
- Box «Hinweise Arbeitsgesetz» für diesen Monat.

### 6.6 Projekte (Projektleiter) – FA_02, NFA_03
Screenshot: `09_projektleiter_projekte.png`

- Untertitel: «Stand jetzt, 14:35 Uhr. Sichtbar sind nur Ihre Projekte.»
- Nur Projekte, deren Projektleitung der angemeldete Benutzer ist; bei Marco sind das P-2041 und P-2063.
- **Projektkarten** (anklickbar, die gewählte hat einen blauen Rahmen):
  - Nummer, Name, Status-Chip
  - gebuchte Stunden gross «von X h»
  - Balken: orange ab 85 %
  - «76 % verbraucht, Rest 237:19 h»
  - Gebuchte Stunden = Vortrag + alle Buchungen + laufende Zeitmessungen.
- **Detail des gewählten Projekts:**
  - Säulendiagramm «Stunden pro Woche, alle Mitarbeitenden»: KW 43 bis 50, Wert über jeder Säule, aktuelle Woche dunkler
  - «Nach Mitarbeitenden, seit 19.10.»: Balkenliste
  - «Nach Tätigkeit»: ein gestapelter Balken mit Legende
  - «Letzte Buchungen»:
    - die 7 neusten, laufende zuerst, hinterlegt mit «läuft»
    - Spalten Datum + Zeit, Mitarbeiter/in, Tätigkeit, Bemerkung (Handy-Symbol), Dauer
  - **Kernaussage:** Was Sarah eben gebucht hat, ist hier sofort sichtbar.
- **Rechte Spalte:**
  - **Offene Anträge** von Mitarbeitenden mit Vorgesetztem = angemeldeter Benutzer. Angezeigt werden Name, Art, Zeitraum, Tage und Stellvertretung, dazu die Knöpfe **Bewilligen** und **Ablehnen**.
  - **Abwesend im Team** in den nächsten 35 Tagen: Name, Zeitraum, «beantragt» falls offen. **Kein Grund.** Fussnote «Den Grund sieht nur das Personalbüro.»

### 6.7 Übersicht (Entwicklungsleitung) – FA_03
Screenshot: `10_entwicklungsleitung_uebersicht.png`

- Kacheln:
  - Aktive Projekte (Anzahl ohne INT, «x mit Budget-Risiko»)
  - Projektstunden Dezember (bis heute)
  - Ø Auslastung (KW 47 bis 50)
  - Über Budget (Anzahl, Projektnummern; Kachel orange, wenn grösser als 0)
- Tabelle «Projekte nach Budgetverbrauch» (absteigend):
  - Projekt
  - Projektleitung
  - Budget
  - Gebucht
  - Verbrauch (Balken + %)
  - Status-Chip

### 6.8 Auslastung (Entwicklungsleitung) – FA_13
Screenshot: `11_entwicklungsleitung_auslastung.png`

- Tabelle aller Mitarbeitenden ausser Entwicklungsleitung und Personalbüro (Name und Funktion, Pensum).
- Spalten KW 47 bis 50 (die aktuelle mit «läuft»); dazu «Abwesend geplant» in den nächsten 6 Wochen, nur Daten und kein Grund.
- Zellenfarben:
  - unter 80 %: sehr hell
  - 80 bis 100 %: hellblau `#BFD6E6`
  - bis 105 %: `#6FA6CB`
  - über 105 %: `#C0461B` mit weisser Schrift
  - ganze Woche abwesend: grau mit «abwesend»
- Legende oben rechts. Fussnote mit Schloss: «Gründe von Abwesenheiten sind hier nicht sichtbar.»

### 6.9 Monatsauswertung (Personalbüro) – FA_04, FA_06, FA_10, FA_11, NFA_12
Screenshots: `12_personalbuero_monatsauswertung.png`, `13_personalbuero_csv.png`

- Auswahl November / Dezember 2026; Knopf «CSV für Lohnbuchhaltung».
- Kacheln:
  - Visiert («8 von 11», «3 noch offen»; im laufenden Monat «-»)
  - Gleitzeit total
  - Überzeit (über 45 h pro Woche)
  - Hinweise Arbeitsgesetz (orange, wenn grösser als 0)
- Tabelle mit allen 11 Mitarbeitenden:
  - Name, Pensum, Soll, Ist, Differenz
  - Gleitzeit (Monatsende), Überzeit (orange, wenn grösser als 0)
  - Ferien Rest (`11 T`)
  - Absenzen (z. B. «2 Krankheit» mit Schloss-Symbol)
  - Status visiert/offen
- Fussnote: «Ist inklusive Gutschrift für Abwesenheiten. Krankheit und Unfall sieht nur das Personalbüro.»
- Box «Hinweise Arbeitsgesetz»: alle Verstösse im Monat, sortiert nach Datum, jeweils mit Name, Tag bzw. KW, Text und Artikel.
- Box «Übergabe Lohnbuchhaltung»: Knopf «CSV erstellen», darunter «Oktober 2026 übergeben am 02.11.2026».
- **CSV-Dialog:**
  - Vorschau in einem Textfeld (Monospace, nur lesen)
  - Knöpfe Schliessen, Kopieren (Zwischenablage), Herunterladen (Datei `ZES_Lohn_2026-11.csv`, UTF-8 mit BOM, Zeilenende `\r\n`)
  - nach dem Herunterladen wird der Monat als übergeben vermerkt

CSV-Format (Trennzeichen `;`, Stunden dezimal mit Punkt, 2 Stellen):

```
Personalnr;Name;Monat;Pensum;Soll_h;Ist_h;Differenz_h;Gleitzeit_h;Ueberzeit_h;Ferien_Rest;Ferien_Tage;Krankheit_Tage;Militaer_Tage;Weiterbildung_Tage
1014;Meier Sarah;2026-11;100;176.40;181.57;5.17;5.77;0.00;11;0;0;0;1
```

Name als «Nachname Vorname».

### 6.10 Absenzen (Personalbüro) – FA_05, NFA_03
Screenshot: `14_personalbuero_absenzen.png`

- Alle Abwesenheiten aller Mitarbeitenden ab Oktober 2026, neuste zuerst.
- Spalten: Mitarbeiter/in, Art mit Bemerkung (hier **inklusive Krankheit**), Zeitraum, Tage, Status-Chip.

### 6.11 Stammdaten (Personalbüro) – NFA_11
Screenshot: `15_personalbuero_stammdaten.png`

- Tabelle Projekte: Nr. mit Farbpunkt, Bezeichnung, Projektleitung, Budget, Gebucht.
- **Neues Projekt:**
  - Felder: Nummer (Format `P-0000`), Budget in h, Bezeichnung, Projektleitung (Auswahl der Projektleiter)
  - Prüfung:
    - Format
    - Nummer schon vorhanden
    - Bezeichnung leer
    - Budget nicht grösser als 0
  - Das neue Projekt steht **sofort in allen Projekt-Auswahlfeldern** zur Verfügung (vor «INT»). Hinweis: «P-2080 erfasst und ab sofort in der Zeiterfassung wählbar».
- Box Arbeitszeitmodell: «Vollzeit 42 h pro Woche, 8:24 h pro Tag. Gleitzeit ohne Blockzeiten. Pausen und Höchstarbeitszeit nach Arbeitsgesetz.»
- Abwesenheitsarten als Chips.

### 6.12 Handy
Screenshots: `18_mobil_heute.png`, `19_mobil_woche.png`, `20_mobil_abwesenheiten.png`, `17_handy_ansicht_desktop.png`

- Ab **720 px Breite oder schmaler**:
  - Die Navigation oben und der Benutzername verschwinden; das Logo, «Demo» und der Avatar bleiben.
  - Eine **Tab-Leiste unten** (Icon + Text) mit den Navigationspunkten der Rolle; bleibt beim Scrollen unten.
  - Unwichtige Tabellenspalten ausblenden (Tätigkeit/Ort in Buchungslisten; die Tätigkeit erscheint dann klein unter dem Projekt).
  - Kacheln zweispaltig; Stopp/Wechseln über die ganze Breite, 46 px hoch.
- **Handy-Ansicht auf dem Laptop** (für den Beamer):
  - Die App erscheint in einem Handy-Rahmen: 390 px breit, abgerundet, dunkler Rand, dunkelgrauer Hintergrund.
  - Oben rechts der Knopf «Desktop-Ansicht».
  - Umsetzung mit **Container Queries** auf dem App-Element, damit dieselben Regeln wie auf dem echten Handy greifen.
  - Im Rahmen scrollt nur der Inhalt; Menüleiste und Tab-Leiste bleiben stehen. Dialoge und Hinweise bleiben innerhalb des Rahmens.

---

## 7. Fachregeln

**Soll und Ist**
- Soll pro Arbeitstag **8:24 h** (504 Min., Vollzeit 42 h).
- Teilzeit über feste Arbeitstage: Lea Mo bis Do, Selina Mo bis Mi, Claudia Mo bis Do. Nur an diesen Tagen gibt es Soll.
- An Feiertagen kein Soll.
- Ist = gebuchte Zeit + Gutschrift bei Abwesenheit. Die Gutschrift entspricht dem Soll des Tages. Nur bewilligte oder erfasste Abwesenheiten zählen, beantragte nicht.
- Gleitzeitsaldo = Übertrag + Summe (Ist − Soll) aller Tage ab 19.10.2026 bis zum Stichtag. In «Heute» und «Woche»: Stand gestern Abend.

**Arbeitsgesetz (ArG)**
- **Pause (Art. 15):** Lücken zwischen Buchungen zählen als Pause, wenn sie mindestens 15 Min. dauern. Nötig sind:

  | Arbeitszeit | nötige Pause |
  |---|---|
  | mehr als 5:30 h | 15 Min. |
  | mehr als 7 h | 30 Min. |
  | mehr als 9 h | 60 Min. |

- **Ruhezeit (Art. 15a):** zwischen dem Ende des Vortags und dem Beginn mindestens **11 h**.
- **Tagesrahmen (Art. 10):** erste bis letzte Buchung höchstens **14 h** inklusive Pausen.
- **Höchstarbeitszeit (Art. 9):** 45 h pro Woche. Der Teil darüber ist Überzeit. Höchstens 170 h pro Jahr; das wird nur angezeigt.
- Überzeit wird dem Monat zugeordnet, in dem der Freitag der Woche liegt; Wochenhinweise ebenso.
- Die laufende Zeitmessung zählt heute bei allen Prüfungen mit.

**Ferien**
- Anspruch = 25 Tage × Pensum.
- Zählung pro Kalenderjahr 2026, nur Arbeitstage der Person ohne Feiertage:
  - bezogen: bewilligt und Tag ≤ heute
  - geplant: bewilligt und Tag in der Zukunft
  - beantragt: offen
- Rest = Anspruch − bezogen − geplant; verfügbar = Rest − beantragt.
- Abgelehnte Anträge zählen nicht.

**Budget und Auslastung**
- Projektstatus nach Verbrauch:

  | Verbrauch | Status |
  |---|---|
  | unter 10 % | «gestartet» (grau) |
  | unter 85 % | «im Plan» (blau) |
  | 85 bis 100 % | «kritisch» (orange hell) |
  | über 100 % | «überschritten» (orange-rot, weisse Schrift) |

- Auslastung einer Woche = Projektstunden ohne INT ÷ Soll der anwesenden Tage. Ist die Person an allen Soll-Tagen der Woche abwesend, wird «abwesend» angezeigt.

**Zeitmessung**
- Minutengenau; Start auf die aktuelle Minute gerundet, nie vor dem Ende der letzten Buchung.
- Stopp: mindestens 1 Minute.
- Nach dem Stopp wird die letzte Auswahl für den nächsten Start vorbelegt.

**Datenschutz (NFA_03)**
- Mitarbeitende sehen nur ihre eigenen Daten.
- Projektleiter sehen nur ihre eigenen Projekte.
- Projektleitung und Entwicklungsleitung sehen bei Abwesenheiten nie den Grund.
- Krankheit sieht nur das Personalbüro (und die Person selbst).

---

## 8. Demodaten

Alle Daten werden beim Start erzeugt, **immer gleich**. Dafür ein deterministischer Zufallsgenerator, z. B. mulberry32 mit Seed 4711.

### 8.1 Mitarbeitende

| Kürzel | Personalnr | Name | Funktion | Pensum | Arbeitstage | Vorgesetzt | Homeoffice | Projektmix (Gewichte) |
|---|---|---|---|---|---|---|---|---|
| sm | 1014 | Sarah Meier | Bauingenieurin | 100 % | Mo–Fr | mb | ja | P-2041 50, P-2063 35, P-2068 5, INT 10 |
| jb | 1022 | Jonas Baumann | Bauingenieur | 100 % | Mo–Fr | mb | | P-2041 55, P-2068 35, INT 10 |
| lf | 1031 | Lea Frei | Zeichnerin | 80 % | Mo–Do | mb | ja | P-2041 45, P-2057 45, INT 10 |
| mb | 1008 | Marco Brunner | Projektleiter | 100 % | Mo–Fr | ak | | P-2041 35, P-2063 32, INT 33 |
| pw | 1027 | Patrick Widmer | Bauingenieur | 100 % | Mo–Fr | mb | | P-2063 40, P-2068 40, P-2041 15, INT 5 (arbeitet länger, +15 Min./Tag) |
| rs | 1011 | Reto Schmid | Projektleiter | 100 % | Mo–Fr | ak | | P-2068 60, P-2075 25, INT 15 |
| sg | 1035 | Selina Gerber | Zeichnerin | 60 % | Mo–Mi | mb | | P-2057 70, INT 30 |
| dz | 1019 | David Zürcher | Bauingenieur | 100 % | Mo–Fr | mb | | P-2057 60, P-2072 15, P-2068 15, INT 10 |
| nh | 1005 | Nina Huber | Projektleiterin | 100 % | Mo–Fr | ak | ja | P-2057 45, P-2072 15, INT 40 |
| ak | 1002 | Andrea Kälin | Entwicklungsleiterin | 100 % | Mo–Fr | – | | INT 100 |
| cw | 1012 | Claudia Wyss | Personalbüro | 80 % | Mo–Do | ak | ja | INT 100 |

### 8.2 Projekte

| Nr | Name | Projektleitung | Farbe | Start | Tätigkeiten (häufigste zuerst) |
|---|---|---|---|---|---|
| P-2041 | Thurbrücke Instandsetzung | mb | `#2F6F98` | | Berechnung, Planung, Dokumentation, Baustelle, Besprechung |
| P-2063 | Werkhalle Wil Tragwerk | mb | `#56687E` | | Planung, Berechnung, Besprechung |
| P-2057 | Schulhaus Gossau Erweiterung | nh | `#8C7342` | | Planung, Berechnung, Dokumentation, Besprechung |
| P-2068 | Überbauung Rorschach Statik | rs | `#7FA7C4` | | Berechnung, Planung, Besprechung, Baustelle |
| P-2072 | Kantonsstrasse Lärmschutz | nh | `#B78497` | 23.11.2026 | Planung, Berechnung, Besprechung |
| P-2075 | Sporthalle Flawil Vorprojekt | rs | `#8C7BB0` | 07.12.2026 | Planung, Besprechung |
| INT | Intern | – | `#AAB4BF` | | Administration, Besprechung, Weiterbildung |

- **Textfarbe auf Projektfarben:** dunkel (`#13202C`), wenn die Helligkeit (0.299 R + 0.587 G + 0.114 B) über 140 liegt, sonst weiss.
- Farben für neue Projekte der Reihe nach aus: `#2F6F98 #56687E #8C7342 #7FA7C4 #B78497 #8C7BB0 #5E8F8B`.
- **Vortrag** (Stunden vor dem 19.10.): P-2041 140 h, P-2063 30 h, P-2057 80 h, P-2068 180 h, sonst 0.
- **Budget beim Start:** so berechnen, dass der Verbrauch beim Start diesen Quoten entspricht:

  | Projekt | Quote |
  |---|---|
  | P-2041 | 76 % |
  | P-2063 | 95 % |
  | P-2057 | 55 % |
  | P-2068 | 104 % |
  | P-2072 | 26 % |
  | P-2075 | 5 % |

  Formel: Budget = (Vortrag + gebuchte Stunden inkl. laufender Zeit) ÷ Quote, auf 10 h gerundet.
- Tätigkeiten gesamt: Planung, Berechnung, Dokumentation, Baustelle, Besprechung, Reisezeit, Administration, Weiterbildung.
- Orte: Büro, Homeoffice, Extern.

### 8.3 Abwesenheiten beim Start

| Person | Art | Von | Bis | Status | Bemerkung |
|---|---|---|---|---|---|
| sm | Krankheit | 03.02.2026 | 03.02.2026 | erfasst | |
| sm | Ferien | 13.07.2026 | 24.07.2026 | bewilligt | |
| sm | Ferien | 06.10.2026 | 09.10.2026 | bewilligt | |
| sm | Weiterbildung | 12.11.2026 | 12.11.2026 | bewilligt | SIA-Kurs |
| jb | Ferien | 03.08.2026 | 14.08.2026 | bewilligt | |
| jb | Ferien | 26.10.2026 | 30.10.2026 | bewilligt | |
| jb | Ferien | 14.12.2026 | 18.12.2026 | bewilligt | |
| lf | Ferien | 20.07.2026 | 30.07.2026 | bewilligt | |
| lf | Krankheit | 09.11.2026 | 10.11.2026 | erfasst | |
| mb | Ferien | 10.08.2026 | 21.08.2026 | bewilligt | |
| mb | Ferien | 28.12.2026 | 31.12.2026 | bewilligt | |
| pw | Ferien | 07.09.2026 | 25.09.2026 | bewilligt | |
| rs | Ferien | 29.06.2026 | 17.07.2026 | bewilligt | |
| rs | Ferien | 28.12.2026 | 08.01.2027 | bewilligt | |
| sg | Ferien | 16.11.2026 | 20.11.2026 | bewilligt | |
| dz | Ferien | 06.04.2026 | 17.04.2026 | bewilligt | |
| dz | Militär | 23.11.2026 | 27.11.2026 | bewilligt | WK |
| nh | Ferien | 12.10.2026 | 23.10.2026 | bewilligt | |
| ak | Ferien | 21.12.2026 | 01.01.2027 | bewilligt | |
| cw | Ferien | 02.11.2026 | 03.11.2026 | bewilligt | |

### 8.4 Feste Tage (genau so übernehmen)

Diese Tage werden nicht generiert. Sie sorgen dafür, dass Woche, Papier-Zettel und Hinweise immer gleich aussehen. Ohne Angabe gilt: Ort Büro, keine Bemerkung, nicht mobil.

| Person | Datum | Von - Bis | Projekt | Tätigkeit | Ort | Bemerkung | mobil |
|---|---|---|---|---|---|---|---|
| sm | Mo 07.12. | 07:30 - 09:45 | P-2041 | Berechnung | | Nachweis Fahrbahnplatte | |
| | | 10:00 - 12:15 | P-2041 | Berechnung | | Nachweis Fahrbahnplatte | |
| | | 13:00 - 16:25 | P-2063 | Planung | | Schalungspläne Halle | |
| | | 16:25 - 17:10 | INT | Administration | | Mails, Ablage | |
| sm | Di 08.12. | 07:45 - 10:45 | P-2041 | Berechnung | | | |
| | | 11:00 - 12:30 | P-2041 | Dokumentation | | Bericht Zustandserfassung | |
| | | 13:00 - 15:45 | P-2063 | Planung | Homeoffice | | |
| | | 15:45 - 16:45 | INT | Administration | Homeoffice | Teamsitzung | |
| sm | Mi 09.12. | 07:15 - 09:30 | P-2041 | Berechnung | | | |
| | | 09:45 - 13:15 | P-2041 | Baustelle | Extern | Bauaufnahme Widerlager | ja |
| | | 13:45 - 16:05 | P-2063 | Planung | | | |
| | | 16:05 - 17:05 | INT | Administration | | | |
| sm | Do 10.12. | 08:25 - 10:25 | P-2041 | Dokumentation | | Bericht Zustandserfassung | |
| | | 10:40 - 13:10 | P-2063 | Planung | | | |
| | | 13:45 - 15:30 | P-2063 | Planung | | | |
| | | 15:30 - 17:00 | P-2068 | Besprechung | | Koordination Architekt | |
| | | 17:00 - 17:45 | INT | Administration | | | |
| sm | Fr 11.12. | 07:32 - 09:50 | P-2041 | Berechnung | | Nachweis Fahrbahnplatte | |
| | | 10:05 - 12:00 | P-2063 | Planung | | Bewehrung Fundamente | |
| | | 12:45 - 13:30 | INT | Administration | | Teamsitzung | |
| jb | Do 10.12. | 07:20 - 09:30 | P-2068 | Berechnung | | | |
| | | 09:45 - 13:45 | P-2041 | Baustelle | Extern | Bauaufnahme Lager | ja |
| | | 14:30 - 16:45 | P-2041 | Dokumentation | | | |
| lf | Do 10.12. | 07:30 - 10:00 | P-2057 | Planung | | | |
| | | 10:15 - 12:15 | P-2057 | Berechnung | | | |
| | | 13:00 - 16:15 | P-2041 | Planung | | Bewehrungspläne Achse 3 | |
| lf | Mi 25.11. | 07:30 - 11:40 | P-2057 | Planung | | | |
| | | 11:55 - 15:25 | P-2041 | Planung | | | |
| rs | Di 17.11. | 09:00 - 12:00 | P-2068 | Berechnung | | | |
| | | 13:00 - 17:00 | P-2068 | Planung | | | |
| | | 19:30 - 22:15 | P-2068 | Berechnung | Homeoffice | Nachweis Erdbeben, Abgabe | |
| rs | Mi 18.11. | 07:45 - 10:00 | P-2068 | Besprechung | | Projektsitzung | |
| | | 10:15 - 12:00 | P-2068 | Planung | | | |
| | | 12:45 - 16:30 | P-2068 | Berechnung | | | |

**Zielzeiten Patrick (pw) in KW 47**: Mo 16.11. 9:30 h, Di 9:45 h, Mi 9:15 h, Do 9:30 h, Fr 9:15 h (zusammen 47:15 h). Diese Tage werden generiert, aber mit genau dieser Arbeitszeit und ohne Wochendeckel.

### 8.5 Generator für alle übrigen Tage

Für jede Person und jeden Tag vom 19.10. bis 11.12.2026. Übersprungen wird ein Tag, wenn er kein Arbeitstag der Person ist, ein Feiertag ist, die Person abwesend ist (bewilligt oder erfasst) oder für ihn ein fester Tag existiert.

1. Arbeitsbeginn zufällig 07:00 bis 08:05 in 5-Minuten-Schritten.
2. Tagesziel = 8:24 h + zufällig −20 bis +40 Min. (5-Min.-Schritte). Bei Patrick kommen 15 Min. dazu.
3. **Wochendeckel:** Summe pro Woche höchstens 44:50 h. Der letzte Tag wird gekürzt, aber auf mindestens 4 h. Ausnahme: Patrick KW 47.
4. Vier Blöcke mit den Anteilen 27 / 23 / 28 / 22 % (je ±4 %), auf 5 Min. gerundet. Nach Block 1 folgen 15 Min. Pause. Nach Block 2 folgt Mittag mit 30 bis 45 Min.; liegt das Tagesziel über 9 h, sind es 45 oder 60 Min.
5. Pro Block wird das Projekt nach dem Projektmix gewählt, und zwar nur Projekte, deren Start ≤ Datum ist. Die Tätigkeit stammt aus der Liste des Projekts; frühere Einträge sind wahrscheinlicher.
6. Baustelle bedeutet Ort Extern und zu 80 % mobil. Personen mit Homeoffice haben zu 30 % einen Homeoffice-Tag. Eine Bemerkung gibt es mit 50 % Wahrscheinlichkeit aus dieser Liste:
   - Berechnung: Nachweis Fahrbahnplatte, Statik Dachträger, Bemessung Stützen, Erdbebennachweis, Lastannahmen
   - Planung: Bewehrungspläne, Schalungspläne, Details Anschlüsse, Plankontrolle
   - Dokumentation: Technischer Bericht, Protokoll, Nutzungsvereinbarung
   - Baustelle: Bauaufnahme, Begehung mit Bauleitung, Kontrolle Bewehrung
   - Besprechung: Koordination Architekt, Projektsitzung, Telefon Bauherrschaft
   - Administration: Mails, Ablage, Teamsitzung, Offerte
7. Folgen zwei Blöcke ohne Lücke mit gleichem Projekt und gleicher Tätigkeit aufeinander, werden sie zusammengelegt.
8. **Heute (11.12.)** für alle ausser Sarah: nur Blöcke, die vor 14:15 beginnen, und spätestens um 14:28 abgeschnitten. Niemand ausser Sarah hat eine laufende Zeitmessung.

Mit diesen Regeln entstehen **keine zufälligen Verstösse gegen das Arbeitsgesetz**. Die einzigen Hinweise kommen aus den festen Tagen und aus Patrick KW 47.

### 8.6 Kalibrierung beim Start

- **Gleitzeit-Übertrag** pro Person so setzen, dass der Saldo am Stichtag stimmt:

  | Person | Saldo | Stichtag |
  |---|---|---|
  | sm | +6:45 | 10.12. |
  | jb | +14:05 | 30.11. |
  | lf | +2:10 | 30.11. |
  | mb | +9:40 | 30.11. |
  | pw | +22:40 | 30.11. |
  | rs | +18:30 | 30.11. |
  | sg | -3:15 | 30.11. |
  | dz | +1:20 | 30.11. |
  | nh | +4:00 | 30.11. |
  | ak | +12:00 | 30.11. |
  | cw | +1:30 | 30.11. |

- **Überzeit 2026 vor dem 19.10.:** pw 30:00 h, rs 36:00 h, sonst 0.
- **Budgets** nach der Quote in Kapitel 8.2.

### 8.7 Startzustand

- Angemeldet ist Sarah Meier in der Ansicht «Heute».
- **Laufende Zeitmessung** von Sarah seit 13:30: P-2041, Baustelle, Extern, mobil, «Begehung Widerlager».
- **Visum November:**
  - visiert: jb, lf, mb, rs, sg, nh, ak, cw
  - offen: sm, pw, dz
- Übergabe Lohnbuchhaltung: Oktober 2026 am 02.11.2026.
- Ferienantrag-Formular vorausgefüllt (siehe 6.4).
- Ansicht Woche auf KW 50; Kalender auf Dezember 2026; Monatsauswahl auf November.
- Anforderungs-Tags ausgeblendet, Handy-Ansicht aus.

---

## 9. Erwartete Werte beim Start (Abnahmetest)

| Wo | Erwartung |
|---|---|
| Heute (Sarah) | Ist 6:03 h plus laufende Zeit, Soll 8:24 h, laufend 1:05:xx, Pausen 60 Min. (nötig 15), Ruhezeit 13:47 h seit Do 10.12. 17:45, Gleitzeit **+6:45 h**, Ferien **11 Tage** (14 bezogen), Überzeit 0:00 h |
| Woche KW 50 | Mo 8:40, Di 8:15, Mi 9:05, Do 8:30, Fr 6:03 (läuft). Total **40:33** von 42:00. Saldo Woche **+0:54**. Pausen 60 / 45 / **45** / 50 / 60. Genau **1 Hinweis**: Mittwoch, 9:05 h und nur 45 Min. Pause, nötig sind 60 Min. |
| Wochenrapport-Zeilen | P-2041 Berechnung 4:30 / 3:00 / 2:15 / - / 2:18 = 12:03 · P-2041 Dokumentation - / 1:30 / - / 2:00 / - = 3:30 · P-2041 Baustelle - / - / 3:30 / - / 1:05 = 4:35 · P-2063 Planung 3:25 / 2:45 / 2:20 / 4:15 / 1:55 = 14:40 · P-2068 Besprechung Do 1:30 · INT Administration 0:45 / 1:00 / 1:00 / 0:45 / 0:45 = 4:15 |
| Ferienantrag | 21.12. bis 31.12.2026 ergibt **8 Arbeitstage**, 25.12. nicht angerechnet, Rest danach **3 Tage** |
| Projektleiter | P-2041 rund 76 % «im Plan», P-2063 rund 94 bis 95 % «kritisch» |
| Entwicklungsleitung | 6 aktive Projekte; über Budget nur P-2068 (rund 104 %); Patrick in KW 47 über 105 % (orange) |
| Personalbüro November | Visiert **8 von 11**. Genau **3 Hinweise**: Patrick KW 47 (47:15 h, 2:15 h Überzeit, Art. 9), Reto 18.11. (Ruhezeit 9:30 h, Ende 22:15, Beginn 07:45, Art. 15a), Lea 25.11. (7:40 h, nur 15 Min. Pause, nötig 30, Art. 15) |
| Konsole | keine Fehler und keine Warnungen |

Die absoluten Projektstunden hängen vom Generator ab. Die Prozentwerte und alle Werte von Sarah müssen stimmen.

---

## 10. Vorführung am Stand (muss flüssig klappen)

1. Taste 1 → **Woche** → Spaltenkopf **Mi** klicken. Die Details zeigen die zu kurze Pause.
2. **Heute** → **Stopp**. Die Buchung erscheint sofort in der Liste, der Hinweis lautet z. B. «Gebucht: P-2041 Baustelle, 1:06 h». Die Dauer hängt vom Zeitpunkt ab.
3. **Abwesenheiten** → **Antrag einreichen**.
4. Taste 2 → **Projekte**: Sarahs neue Buchung steht zuoberst unter «Letzte Buchungen» → Antrag **bewilligen**.
5. Taste 3 → **Übersicht** → **Auslastung**.
6. Taste 4 → **Monatsauswertung** → **CSV für Lohnbuchhaltung** → Herunterladen.
7. Menü → **Demo zurücksetzen**. Alles ist wieder wie beim Start.

---

## 11. Nicht im Umfang

- kein Login, kein Server, keine Datenbank
- keine Synchronisation zwischen Laptop und Handy (jedes Gerät hat eigene Demodaten)
- kein SSO, kein echtes Excel, kein Druck
- keine Speicherung über ein Neuladen hinaus

---

## 12. Screenshots

| Datei | Inhalt |
|---|---|
| `01_heute.png` | Heute mit laufender Zeitmessung |
| `02_woche.png` | Wochenrapport KW 50 |
| `03_woche_tagdetail.png` | Wochenrapport mit geöffnetem Mittwoch und ArG-Hinweis |
| `04_dialog_zeit_nachtragen.png` | Dialog mit Live-Prüfung und Warnung |
| `05_abwesenheiten_antrag.png` | Ferienkonto, Kalender, vorausgefülltes Formular |
| `06_abwesenheiten_beantragt.png` | nach dem Einreichen (beantragt im Kalender und in der Liste) |
| `07_monat.png` | Monat November mit Knopf «visieren» |
| `08_benutzermenue.png` | geöffnetes Benutzermenü |
| `09_projektleiter_projekte.png` | Projekte von Marco mit offenem Antrag |
| `10_entwicklungsleitung_uebersicht.png` | alle Projekte nach Budgetverbrauch |
| `11_entwicklungsleitung_auslastung.png` | Auslastung KW 47 bis 50 |
| `12_personalbuero_monatsauswertung.png` | Monatsauswertung November mit 3 Hinweisen |
| `13_personalbuero_csv.png` | CSV-Dialog |
| `14_personalbuero_absenzen.png` | alle Abwesenheiten inkl. Krankheit |
| `15_personalbuero_stammdaten.png` | Projekte und Formular «Neues Projekt» |
| `16_anforderungen_eingeblendet.png` | Heute mit eingeblendeten FA-Tags |
| `17_handy_ansicht_desktop.png` | Handy-Ansicht im Rahmen auf dem Laptop |
| `18_mobil_heute.png` | echtes Handy, Heute |
| `19_mobil_woche.png` | echtes Handy, Woche |
| `20_mobil_abwesenheiten.png` | echtes Handy, Abwesenheiten |
| `21_dunkelmodus_heute.png` | Heute im Dunkelmodus |

Die Screenshots zeigen das Zielbild. Kleine Abweichungen bei Abständen sind in Ordnung. Aufbau, Farben, Texte und Werte (Kapitel 9) sollen übereinstimmen.

---

## 13. Vorgehen und Kontrolle

1. Zuerst Hilfsfunktionen, Daten und Regeln bauen. Dann die Werte aus Kapitel 9 mit einem kleinen Testskript oder in der Konsole prüfen.
2. Danach die Ansichten in der Reihenfolge Heute, Woche, Abwesenheiten, Monat, Projekte, Übersicht, Auslastung, Personalbüro.
3. Am Schluss prüfen:
   - alle Ansichten in allen 4 Rollen ohne Konsolenfehler
   - die Vorführung aus Kapitel 10 einmal komplett durchspielen
   - Handy 390 px: kein seitliches Scrollen der Seite (Tabellen dürfen in ihrer Box scrollen)
   - Dunkelmodus lesbar
   - Start per Doppelklick ohne Internet
   - «Demo zurücksetzen» stellt den Startzustand her
