# Uhr stellen

Web-App zum Uhrzeit-Lernen: Die App sagt eine Uhrzeit an («halb elf» oder digital «zehn Uhr dreissig»),
das Kind stellt sie an einer Zeigeruhr mit gekoppelten Zeigern ein. 15 Niveaus, Kinderprofile mit
Comicfiguren, Lehrpersonenmodus mit Rechen-Sperre. Alle Daten bleiben auf dem Gerät.

- Starten lokal: `python3 -m http.server 8644` und http://localhost:8644 öffnen.
- Tests: `node --test`
- Nach jeder Änderung `VERSION` in `sw.js` erhöhen, sonst laden installierte iPads die neue Version nicht.

Planung: `docs/superpowers/specs/2026-11-28-uhrzeit-design.md`
