# Übergabe – Entwicklung auf Nutzerwunsch pausiert

Stand: 2. November 2026. Der Nutzer möchte auf seinem grossen PC weiterarbeiten. Keine weitere Funktionsentwicklung bis zu seinem Folgeauftrag.

## Gesichert und geprüft
- ARCHITEKTUR.md: Vision, vollständiger Ausbauplan, Datenmodell, technische Grenzen, Etappen und Qualitätssicherung.
- React-/TypeScript-Projekt mit Dexie, FSRS, Projekten, Textkarten, Prüfungsagenda, Review-Statistik, JSON-Backup und einfachem Anki-TSV-Austausch.
- TypeScript-Typprüfung erfolgreich.
- 15 Unit-/Datenbanktests erfolgreich (Vitest, fake-indexeddb).
- Produktionsbuild erfolgreich; PWA-Service-Worker und Offline-Assets generiert.
- Lockfile vorhanden; Pakete wurden installiert. pnpm meldete zunächst ein nicht freigegebenes esbuild-Buildskript; Freigabe ist inzwischen in pnpm-workspace.yaml deklariert. Build funktionierte mit vorhandenem Plattformpaket.

## Noch NICHT bestätigt
- Browserbedienung und tatsächlicher Offline-Neustart sind nicht geprüft. Die lokale Vorschau startete auf Port 4173, war aus den Prüfwerkzeugen aber nicht erreichbar (Verbindungsfehler/Timeout). Kein erfolgreicher Browserablauf behauptet.
- Daher M1 noch nicht vollständig abgenommen. Kein produktionsreifes Gesamtsystem.
- .apkg, Anki-Sync, PDF, Quellen, verknüpfte Notizen, Volltextindex, Simulator, adaptive Planung, lokale KI und Fremdplugins sind geplant, nicht implementiert.
- Kein Git-Remote, Cloud-Auftrag oder automatische Synchronisierung mit einem anderen PC eingerichtet.

## Auf dem grossen PC fortsetzen
1. Das Übergabe-ZIP übertragen, vollständig entpacken und den Ordner StudyOS in Codex öffnen. Ein sichtbarer Chat allein bestätigt keine Übertragung der lokalen Dateien.
2. Node.js 24 und pnpm bereitstellen. Im Projekt `pnpm install --frozen-lockfile`, dann `pnpm test` und `pnpm build`.
3. `pnpm preview` und http://localhost:4173/ öffnen. Stets dieselbe Adresse und dasselbe Browserprofil verwenden; Datenbanken sind pro Browserprofil und Origin getrennt.
4. Zuerst Browserprüfung: Projekt/Karte/Termin anlegen, FSRS bewerten, neu laden, Backup exportieren und in leerem Profil wiederherstellen; danach Offline-Aufruf des Produktionsbuilds prüfen. Keine echten Browserdaten ohne Sicherung löschen.
5. Erst danach M1 abschliessen und M2 beginnen. Vorher ARCHITEKTUR.md lesen.

Das ZIP enthält Quellcode, Lockfile, Dokumentation und den bereits erzeugten dist-Build, aber keine node_modules. Ein bereits vorhandener Lernbestand müsste separat über den JSON-Backup-Export übertragen werden; Browserdaten liegen nicht im Quellcodeverzeichnis.

## Entwicklung in der Cloud
Der lokale Auftrag wird durch PC-Wechsel oder Schliessen der App nicht automatisch zu einem Cloud-Auftrag. Eine veröffentlichte Codex-Cloud-Umgebung mit Repository kann unabhängig vom eingeschalteten PC arbeiten. Ergebnisse müssen anschliessend ins lokale Projekt übernommen werden; das aktualisiert weder die App noch deren Lerndaten automatisch. Cloud-Ausführung unterliegt verfügbaren Kontofunktionen, Nutzungslimits und ggf. Rückfragen. Kein unbegrenztes Weiterarbeiten versprochen.
