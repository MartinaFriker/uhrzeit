# Uhrzeit-App – Design

Stand: 2026-11-28 · Arbeitstitel «Uhr stellen» (Name änderbar)

## Absicht

Kinder lernen die analoge Uhr. Die App sagt eine Uhrzeit an, das Kind stellt sie an
einer Zeigeruhr ein. Eine Lehrperson legt Kinderprofile an und stellt pro Kind ein,
was geübt wird. Vorbilder (nur Ideen, nicht das Design): «Moji Uhrenschule», «Stell die Uhr».

## Ziele

- 15 Niveaus (fest, in dieser Reihenfolge). Muster von Martina: Neues einzeln, dann vor+ab
  zusammen, dann eine Mischung aller bisherigen Zeitarten:

  | Nr. | Abgefragt | Minuten |
  |---|---|---|
  | 1 | ganze Stunden | :00 |
  | 2 | halbe Stunden | :30 |
  | 3 | ganze und halbe gemischt | :00 :30 |
  | 4 | Viertel vor | :45 |
  | 5 | Viertel ab | :15 |
  | 6 | Viertel vor und ab | :15 :45 |
  | 7 | gemischt: ganz, halb, Viertel | :00 :15 :30 :45 |
  | 8 | 5 / 10 / 20 vor | :40 :50 :55 |
  | 9 | 5 / 10 / 20 ab | :05 :10 :20 |
  | 10 | 5 / 10 / 20 vor und ab | :05 :10 :20 :40 :50 :55 |
  | 11 | gemischt: alles bis hier | alle ausser :25 :35 |
  | 12 | fünf vor halb | :25 |
  | 13 | fünf ab halb | :35 |
  | 14 | fünf vor und ab halb | :25 :35 |
  | 15 | gemischt: alle Zeiten | alle 5-Minuten-Zeiten |

  In gemischten Niveaus kommen die Zeitarten (ganz, halb, Viertel vor, …) ungefähr gleich oft
  vor, nicht die Minutenwerte. *(Annahme)* Die Liste 4–15 hat Claude aus Martinas Beispiel 1–7
  fortgesetzt; sie hat nicht widersprochen.
- Ansage nur als kurze Zeitangabe, kein Satz: «halb elf», nicht «Es ist halb elf Uhr».
- Ansage umstellbar auf digital: «zehn Uhr dreissig».
- Schriftliche Anzeige gleichzeitig mit der Ansage. Ton und Schrift je einzeln ein/aus.
- Kinderprofile mit Avatar und Name; Einstellungen pro Kind.
- Lehrpersonenmodus, geschützt durch eine Rechenaufgabe.

## Nicht-Ziele

- Keine Konten, kein Server, keine Cloud-Synchronisation.
- Keine Ablese-Aufgaben («Wie spät ist es?»), keine Digitaluhr-Aufgaben, kein Vor-/Zurückstellen
  um x Minuten. (Mögliche spätere Erweiterungen.)
- Keine 24-Stunden-Zeiten.
- Keine native App jetzt (später via Capacitor wie beim Sprechbrett möglich).

## Anti-Ziele

- Die Uhr darf sich nicht anders verhalten als eine echte Uhr (Stundenzeiger steht bei
  «halb elf» zwischen 10 und 11).
- Kein Design-Klon der Vorbilder.
- Keine Personendaten verlassen das Gerät automatisch. (Nur die bewusst von der Lehrperson
  gespeicherte Sicherungsdatei, siehe unten.)

## Rahmen

- Hauptgerät: iPad (Safari / Home-Bildschirm-PWA), hoch und quer. Läuft auch am Computer.
- Offline-fähig (Service Worker).
- iOS-Web-Apps erhalten nur die deutsche Stimme «Anna» – Erfahrung aus dem Sprechbrett.
- Schweizer Schreibweise (ss statt ß): «dreissig», «Viertel ab».

## Ansätze

1. **Web-App / PWA mit einfachem HTML+JS, GitHub Pages** – gewählt. Schnell auf dem iPad,
   offline, Daten bleiben lokal, gleiches Vorgehen wie Sprechbrett. Nachteil: nur Stimme «Anna».
2. Native iPad-App (Capacitor, App Store) – alle Stimmen, aber mehr Aufwand und App-Review
   für jede Änderung. Später möglich.
3. claude.ai-Artifact – am schnellsten teilbar, aber nicht offline und keine echte Home-Bildschirm-App.

## Von Martina entschieden

- Niveau-Muster (siehe Tabelle), Kurz-Ansage, Digital-Umschaltung, Ton/Schrift einzeln schaltbar, Profile mit Avatar
  und Name, Einstellungen pro Kind inkl. Anzahl Aufgaben pro Niveau, Rechen-Sperre (siehe Auftrag).
- **Zeiger gekoppelt wie bei einer echten Lernuhr. Keine Option «Zeiger einzeln».**
- Web-App.
- Freischalten: das Kind schaltet das nächste Niveau selbst frei (Medaille); die Lehrperson kann
  zusätzlich jedes Niveau von Hand öffnen oder sperren.

## Verhalten

### Uhr

- Der Uhrzustand ist ein einziger Wert: Minuten seit 12:00 (0–719, Schritte von 1 Minute; Zielzeiten bleiben 5-Minuten-Zeiten).
- Minutenzeiger ziehen: Wert ändert sich mit der Drehung; über die 12 hinaus wechselt die Stunde.
  Rastet in 1-Minuten-Schritten ein (Änderung 2026-11-29).
- Nur der Minutenzeiger lässt sich drehen (ziehen irgendwo auf der Uhr dreht ihn); der
  Stundenzeiger dreht nur mit (Änderung 2026-11-29).
- Der Stundenzeiger steht immer fliessend zwischen den Stunden (bei x:30 genau in der Mitte).
- Jede Aufgabe beginnt bei 12:00 (ist das Ziel 12:00, beginnt sie bei 6:00). *(Annahme)*
- Zifferblatt: Zahlen 1–12 und Minutenstriche; Zahlenanzeige pro Kind einstellbar (siehe unten).

### Aufgabe

1. Ansage (Ton und/oder Schrift gemäss Einstellung). Taste «nochmals hören».
2. Kind stellt die Uhr und tippt «Fertig».
3. Richtig: positive Rückmeldung (Animation + kurzer Ton), nächste Aufgabe.
4. Falsch: sanfte Rückmeldung, zweiter Versuch. Nach zweitem Fehler dreht die Uhr langsam
   zur richtigen Zeit, dann nächste Aufgabe. *(Annahme)*
5. Richtig heisst: eingestellter Wert = Zielwert (modulo 12 Stunden).

Zeiten innerhalb eines Niveaus zufällig, ohne direkte Wiederholung derselben Zeit.

### Sprache (analog / digital)

Stundenwort für die Folgestunde bei «halb», «vor», «vor/ab halb». 12:30 → «halb eins».
Bei ganzen Stunden «ein Uhr», sonst «eins» («Viertel ab eins»).

| Zeit  | Analog                 | Digital                   | Schrift digital |
|-------|------------------------|---------------------------|-----------------|
| 10:00 | zehn Uhr               | zehn Uhr                  | 10:00           |
| 10:30 | halb elf               | zehn Uhr dreissig         | 10:30           |
| 10:15 | Viertel ab zehn        | zehn Uhr fünfzehn         | 10:15           |
| 10:45 | Viertel vor elf        | zehn Uhr fünfundvierzig   | 10:45           |
| 10:05 | fünf ab zehn           | zehn Uhr fünf             | 10:05           |
| 10:20 | zwanzig ab zehn        | zehn Uhr zwanzig          | 10:20           |
| 10:40 | zwanzig vor elf        | zehn Uhr vierzig          | 10:40           |
| 10:25 | fünf vor halb elf      | zehn Uhr fünfundzwanzig   | 10:25           |
| 10:35 | fünf ab halb elf       | zehn Uhr fünfunddreissig  | 10:35           |

Im Analog-Modus zeigt die Schrift die Worte («halb elf»), im Digital-Modus die Ziffern («10:30»).
Gesprochen wird mit Web Speech API, deutsche Stimme (Vorzug de-CH, sonst de-DE). Ist Ton
aus oder keine Stimme verfügbar, ist die Schrift immer sichtbar. *(Annahme: Ton und Schrift
können nicht beide aus sein; die App verhindert das.)*

### Ablauf für das Kind

- Startbildschirm: Avatare mit Namen. Tippen → eigene Niveau-Auswahl.
- Niveau-Auswahl: eine Karte pro Niveau mit Nummer, Text («Viertel vor»), kleiner Uhr mit
  Beispielzeit und Beispieltext («Viertel vor vier»), sowie der besten Medaille. Bei gemischten
  Niveaus wechselt die kleine Uhr langsam zwischen Beispielen. Gesperrte Niveaus sind sichtbar,
  aber ausgegraut mit Schloss. *(Annahme: sichtbar statt versteckt, damit das Kind sieht, was kommt.)*
- Freischalten: Erreicht das Kind in einem Niveau mindestens die eingestellte Medaille, öffnet
  sich das nächste Niveau automatisch (mit kleiner Feier). Vorgabe Silber; pro Kind einstellbar
  Bronze / Silber / Gold. Am Anfang ist Niveau 1 offen. *(Schwelle: Annahme)*
- Nach N Aufgaben (N pro Niveau eingestellt): Abschluss mit Medaille.
  Gold = alle beim ersten Versuch richtig, Silber ≥ 75 % beim ersten Versuch richtig, Bronze darunter.
  «Treffer» zählt überall nur den ersten Versuch. Angezeigt wird die beste bisher erreichte Medaille. *(Annahme)*
- Zahnrad oben in der Ecke → Rechen-Sperre → Lehrpersonenmodus.

### Lehrpersonenmodus

- Sperre (Auftrag sagt nur «geschützt mit Rechnung»): Rechenaufgabe mit Zifferneingabe,
  nach falscher Antwort neue Aufgabe, keine Sperrfrist, eine einzige Plus- oder Minusaufgabe, bis 20 oder bis 100 ohne Zehnerübergang, keine Kettenrechnung (z. B. «43 + 25», Änderung 2026-11-29).
  Vorlage: `gate.js` aus dem Sprechbrett, verschärft.
- Kinder anlegen, bearbeiten, löschen: Name + Avatar aus einer festen Auswahl von ~20
  Figuren im Comicstil (Martina: keine Tierbilder, damit es für ältere Schüler nicht «kindisch»
  wirkt). Eigene SVG-Zeichnungen in der App, keine bekannten Comicfiguren, keine Fotos.
  Vielfältig: verschiedene Hautfarben, Frisuren, Brillen, Mützen/Kopftuch, Ausdruck eher
  «cool» als «süss». Keine externen Bilddienste. *(Anzahl und Ausführung: Annahme)*
- Einstellungen pro Kind:
  - welche Niveaus offen sind (von Hand öffnen/sperren, überschreibt die Automatik)
  - Medaille fürs automatische Freischalten (Bronze / Silber / Gold)
  - Anzahl Aufgaben pro Niveau (1–20, Vorgabe 5; einmal für alle setzen oder je Niveau)
  - Ansage analog / digital
  - Ton ein/aus, Schrift ein/aus
  - Zahlen am Zifferblatt: alle / nur 12, 3, 6, 9 / keine
- Übersicht pro Kind: beste Medaille und Trefferquote pro Niveau (über alle Durchgänge,
  gespeichert als Zähler «Aufgaben» und «beim ersten Versuch richtig»). *(Annahme)*
- Sicherung: alle Profile als Datei exportieren und importieren (Gerätewechsel). *(Annahme)*

## Technik

- Ordner `~/checkouts/uhrzeit`, später GitHub `MartinaFriker/uhrzeit`, GitHub Pages.
- Einfaches HTML/CSS/ES-Module, keine Build-Schritte. Uhr als SVG.
- Daten in `localStorage`.
- `sw.js` mit `VERSION`, bei jeder Änderung erhöhen (wie Sprechbrett).
- Tests mit `node --test` für die reine Logik: Sprachtexte, Zeitauswahl pro Niveau,
  Winkel ↔ Wert inkl. Einrasten und Stundenwechsel, Prüfung, Medaillen, Sperre.
- Code-Kommentare auf Englisch.

## Dem Bauenden überlassen

- Visuelles Design (kindgerecht, ruhig, gross, eigenständig), Farben, Töne, Animationen.
- Dateiaufteilung, genaue Ziehlogik (z. B. welcher Zeiger beim Berühren nahe der Mitte).
- App-Icon und Manifest.
