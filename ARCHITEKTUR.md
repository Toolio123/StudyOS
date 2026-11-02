# StudyOS – Spezifikation und Entwicklungsplan

Stand: 2. November 2026. Produktziel: eine persönliche, lokale Lernzentrale für Schule, Matura, Hochschule und lebenslanges Lernen. Keine Genetik-Spezialsimulation. Diese Fassung übernimmt die sichtbare Altplanung und die aktuellen Anforderungen; die langen alten Chatantworten waren nur gekürzt abrufbar.

## Produkt und Qualitätsziele

Desktop-first, deutsch, Tastaturbedienung, responsive ab 360 px. Ein Benutzer, beliebig viele getrennte Lernprojekte und archivierte Semester. Kern ohne Konto, Telemetrie, externe Schriftarten, Cloud oder KI. Lokaler Betrieb verursacht keine verpflichtenden Abonnement- oder API-Kosten. Hardware, Strom, Speicher, Wartung und optionales Hosting bleiben reale Aufwände. „Für immer“ ist kein technisches Versprechen: offene Datenformate, Backups und reproduzierbare Builds ermöglichen langfristige Weiterverwendung.

## Architekturentscheidungen

1. React + TypeScript + Vite als statische Web-App. IndexedDB über Dexie; keine lokalen Daten in einem Serverkonto. Anwendungsschicht kapselt Datenbankzugriffe und schreibt zusammengehörige Änderungen in Transaktionen.
2. FSRS über die gepflegte Bibliothek ts-fsrs, hinter einem eigenen Adapter. Exakte Paketversionen im Lockfile. Algorithmus und Konfiguration pro Lernereignis dokumentieren; kein selbst erfundener Wiederholungsalgorithmus. Anfangs Standardparameter, später optional lokal trainierte Parameter mit Vergleich gegen zurückgehaltene Lernereignisse.
3. Zeiten als UTC-ISO, reine Prüfungstage als YYYY-MM-DD in lokaler Kalendersemantik. Keine Umwandlung eines Prüfungstags über UTC-Mitternacht. IDs UUID, unveränderliche Lernereignisse; Schema-Versionen und explizite Migrationen.
4. Offline-PWA mit lokal gebündelten Assets. Service Worker erst im Produktionsbuild; Updates dürfen die Datenbank nicht löschen. Stabile Adresse http://localhost:4173: andere Ports, Browserprofile oder Domainnamen haben getrennte Datenbanken. Kein file://-Betrieb.
5. Module über typisierte Schnittstellen für Scheduler, Importer, Suche und Planung. Zunächst interne Module, kein beliebiger fremder JavaScript-Code. Später fremde Erweiterungen nur isoliert mit deklarativen Fähigkeiten und ausdrücklicher Aktivierung.
6. Optional später Tauri-Desktoppaket mit SQLite und Dateisystem-Brücke. Das ist eine gesonderte Migration und ersetzt nicht stillschweigend IndexedDB. Vorteile: grosse Dateibestände und kontrollierte lokale Integrationen; zusätzliche Wartung für Installer, Signierung und Sicherheitsupdates.

## Funktionsumfang

| Bereich | Zielverhalten und Grenzen |
|---|---|
| Projekte | Fächer, Module, Semester, Tags, Archive, Lernziele und zugehörige Quellen; semesterübergreifende Wiederholung |
| Wissen | Markdown-Notizen, Formelsammlung mit KaTeX, stabile [[id]]-Querverweise, Backlinks, Konzepte und Beziehungen; Verschieben ändert keine IDs |
| Karten | Frage/Antwort, Cloze, Bildverdeckung, Audio; FSRS, Pausieren, Tageslimits, Rückgängig, getrennte neue und fällige Karten |
| Aufgaben | Single/Multiple Choice, Kurzantwort, Zahlen mit Einheiten/Toleranz, Zuordnung, Reihenfolge, Herleitung, Essay, mündliche Selbstprüfung und Fälle; Rubriken für manuelle Bewertung. Freitext ist ohne verlässliche Musterlösung nicht automatisch objektiv benotbar |
| Prüfungen | Kalender, Lernziele, Stoffumfang, Gewichtung, Zeitbudget, Aufgabenpool; reproduzierbare Prüfungssnapshots, Timer, Unterbrechungen, Auswertung und Fehlerkategorien |
| Planung | Verfügbarkeit, freie Tage, Priorität, Fristen, Vorwissen, FSRS-Wiederholungen, Puffer. Erklärbare Vorschläge, Vorschau und manuelle Anpassung; Überlast sichtbar machen, keine unmöglichen Lernversprechen |
| Lernpfade | Voraussetzungen als gerichteter azyklischer Graph, Zyklenerkennung, Etappen, mehrere Wege und selbst gesetzte Abschlusskriterien |
| Suche | Volltext über Notizen, Karten, Ziele und extrahierten Dokumenttext; Filter nach Projekt/Typ/Tag/Quelle. Später MiniSearch im Web Worker, persistierter wiederaufbaubarer Index, deutsche Normalisierung und Trefferkontext. Kein Vektorzwang |
| Dokumente | Originaldateien als Blobs, SHA-256-Deduplikation, PDF.js-Viewer, Seitenanker, Annotationen, Textauszug, Dateigrössenlimits und Quotenanzeige. Scans brauchen lokale OCR als optionale schwere Erweiterung |
| Quellen | Autor, Titel, Jahr, DOI, URL, Zugriffsdatum, Seiten, Anhänge, Zitatbeziehungen. BibTeX und CSL-JSON, später Zotero-Dateiaustausch. DOI-Metadatenabruf nur optional online |
| Statistik | Reviews, tatsächliche Lernzeit, fällige Karten, Wiederholungsqualität und Fehler je Lernziel; Selbstbewertungen getrennt von geprüfter Leistung. Kein behaupteter Wissensprozentsatz aus wenigen Antworten |
| Portabilität | Versioniertes vollständiges JSON/ZIP-Backup mit Assets, Prüfsummenmanifest, Wiederherstellungsvorschau; Markdown, TSV/CSV, ICS, BibTeX/CSL-JSON als offene Teilformate |
| Lokale KI | Optionaler Adapter zu lokalem Modellserver, etwa Ollama. Keine Pflicht, keine API-Kosten im Kern, aber Modell-Downloads, RAM/VRAM und Strom nötig. Quellengebundene Entwürfe mit Bestätigung, keine automatische Wahrheit oder Bewertung |

## Anki: ehrlicher Integrationsvertrag

Stufe A: UTF-8-TSV mit Front, Back und Tags, Vorschau und Fehlerbericht. Nur Textkarten, keine Medien, Templates oder Lernhistorie; beim Import frische FSRS-Karten. Exportdatei enthält Anki-Feldtrennungsheader und deaktiviertes HTML.

Stufe B: .apkg über ZIP/SQLite/WASM im Worker oder lokale Desktop-Brücke. Alte und moderne Paketvarianten benötigen getrennte Fixtures. Medien, Cloze, Notiztypen und mehrere Karten pro Notiz sind ausdrücklich zu mappen; fremdes HTML wird bereinigt, Skripte nie ausgeführt. Vor Import Grenzen für entpackte Grösse und Dateianzahl prüfen. Unbekannte Templates melden, Original erhalten. Anki-Lernhistorie darf nicht als garantiert identischer FSRS-Zustand ausgegeben werden.

Stufe C: freiwillige lokale AnkiConnect-Anbindung an laufendes Anki Desktop, feste Loopback-Adresse, freigegebener Origin und ggf. API-Schlüssel. Browser-CORS und lokale Netzwerkberechtigungen können dies blockieren; gegebenenfalls Desktop-Brücke. Zunächst einseitiger expliziter Inhaltsabgleich. Später beidseitig mit externen IDs, Revisionsnummern, Löschmarkern, Konfliktvorschau und Idempotenz. Nie zwei Scheduler konkurrierend dieselbe Karte steuern lassen: Lernzustand hat einen gewählten Eigentümer. Direkter AnkiWeb-Sync wird nicht zugesagt.

## Datenmodell

Gemeinsame Metadaten: id, createdAt, updatedAt, revision; später deletedAt und deviceId für Sync.

| Entität | Felder / Beziehungen |
|---|---|
| Project | title, description, phase, archivedAt; 1:n Topic, Goal, Note, Card, Exam |
| Topic / Concept | projectId, title, parentId; ConceptEdge(fromId,toId,relation) |
| Goal | projectId, title, targetDate, status, prerequisiteIds, evidenceIds |
| Note | projectId, title, markdown, tags; Link(fromId,toId,kind) |
| Card | projectId, front, back, tags, type, suspended, schedulerState, schedulerVersion |
| Review | cardId, projectId, occurredAt, rating, duration, before, after, schedulerConfig; append-only |
| Exercise | projectId, version, discriminated payload je Aufgabentyp, answer, rubric, goalIds, sourceAnchors |
| Attempt | exerciseVersionId, response, score, evaluator, duration, errorTags |
| Exam / ExamSession | projectId, title, date, goalIds, duration; Snapshot ausgewählter Aufgabenversionen und Antworten |
| Availability / PlanBlock | weekday/date, minutes; start, duration, goalId/cardIds, rationale, manualOverride |
| Document / Asset | projectId, title, assetId, mime, size, hash, extractedText; Blob getrennt vom Suchindex |
| Source / Annotation | CSL-Metadaten; documentId, page, rect/quote, noteId |
| ExternalMapping | provider, localId, externalId, lastSyncedRevision, baseHash |
| Settings / BackupManifest | schemaVersion, locale, timezone, scheduler config; exportVersion, hashes, counts |

Erste Umsetzung reduziert auf Project, Card, Review und Exam. Weitere Tabellen erst mit zugehöriger Migration und Tests. Keine scheinbar fertigen leeren Module.

## Datenverlust, Sicherheit und Grenzen

IndexedDB ist kein Backup: Browserbereinigung, Profilverlust und Speicherknappheit können Daten entfernen. Persistenz anfordern, Ergebnis anzeigen, regelmässige externe Sicherung. PWA-Caches sichern keine Lerndaten. Privater Modus ungeeignet. JSON-Backup der ersten Etappe enthält alle derzeit unterstützten Tabellen; spätere Dokumente brauchen ZIP mit Binärdateien. Import vollständig validieren (Version, IDs, Referenzen, Datum, Grössen), dann atomar schreiben. Eine fehlerhafte Datei darf nichts teilweise überschreiben. Kein destruktiver Austausch ohne gesonderte Vorschau; Anfangsversion importiert nur in leere Datenbank.

Kein raw HTML aus Notizen, Anki oder PDFs in die Oberfläche einsetzen. React-Textdarstellung; spätere Markdown-HTML-Ausgabe sanitizen, unsafe URLs sperren. Module haben keinen unbegrenzten Daten-/Netzwerkzugriff. Backups können persönliche Daten enthalten; erste Version unverschlüsselt, später optional passwortverschlüsseltes Archiv. QuotaExceeded und blockierte Datenbank klar anzeigen.

## Meilensteine und Abnahme

| Etappe | Ergebnis | Nachweis vor Freigabe | grober Arbeitsaufwand* |
|---|---|---|---|
| M0 | Architektur, Kosten-/Grenzenprüfung, Modell, Backlog | Anforderungen rückverfolgbar | 4–8 h |
| M1 | Projekte, Textkarten, FSRS, Prüfungsagenda, Review-Statistik, JSON-Backup, TSV, PWA | Typprüfung, Build, Unit-/DB-Tests, Browserablauf | 12–25 h |
| M2 | Notizen, Ziele, Querverweise, Formeln, Suche | Backlinks nach Umbenennung, Sonderzeichen, 10 000 Notizen | 15–30 h |
| M3 | Universelle Aufgaben, Simulator, Fehlerauswertung | Bewertungsfixtures, Timer/Reload, Snapshotstabilität | 20–40 h |
| M4 | PDF/Assets, Literatur, vollständige ZIP-Backups | Restore mit Medien, beschädigte ZIPs, Quota, grosse PDFs | 20–40 h |
| M5 | Lernpfade, erklärbare adaptive Planung, Langzeitmodus | Zeitzonen/DST, Überlast, Zyklen, deterministische Pläne | 15–30 h |
| M6 | .apkg, AnkiConnect und Konfliktbehandlung | alte/neue Decks, Medien, Duplikate, Offline und Sync-Abbruch | 20–45 h |
| M7 | Optionale lokale KI, sichere Erweiterungen, Desktoppaket | ohne KI voll nutzbar, Capability-Grenzen, Migration | 25–60 h |

*Schätzungen für Umsetzung, Integration und Prüfung, keine Laufzeitgarantie. Gesamter ambitionierter Ausbau eher 130–280+ Stunden als die alten 40–80 Stunden. Verfügbarkeit und Nutzungslimits von Entwicklungswerkzeugen sind davon unabhängig.

## Qualitätssicherung und Entwicklungsablauf

Jede Etappe: Nutzerablauf und Akzeptanzkriterien festlegen → kleine vertikale Funktion implementieren → Tests/Build → Browserprüfung → Ergebnis und offene Grenzen in STATUS.md dokumentieren. TypeScript strict, versionsgebundene Abhängigkeiten, keine Netzabhängigkeit im Laufzeitkern.

Unit: FSRS-Adapter mit fester Uhr, Bewertungslogik, Datumssemantik, Parser und Validierung. Integration: Dexie mit fake-indexeddb, atomare Reviews, Restore und Migrationen, Duplikate und ungültige Fremdschlüssel. Browser: Anlegen → Review → Reload → Export → Restore; offline nach initialem Produktionsaufruf, Tastatur, kleine Ansicht. Später Playwright in CI, Migrationen gegen reale Altbackups, Accessibility-Audit, Restore-Drill und Performance-Budgets (10 000 Karten, 50 000 Reviews; grosse Suchindizes im Worker). Browser-/Hardware-abhängige Performance wird gemessen, nicht pauschal versprochen.

Arbeitsweise mit ChatGPT/Codex: Dieses Verzeichnis ist die dauerhafte Projektgrundlage. Vor jeder Fortsetzung ARCHITEKTUR.md und STATUS.md lesen, dann nächsten offenen Meilenstein mit überprüfbarem Ergebnis umsetzen. Routinemässige reversible Entscheidungen selbst treffen; Rückfragen nur bei fehlenden Inhalten oder folgenreichen Entscheidungen. Nach Ende eines Antwortlaufs wird nicht automatisch endlos weiterprogrammiert. Dateien bleiben erhalten; Weiterarbeit per Folgeauftrag. Die fertige App benötigt kein ChatGPT-Abo.

## Work, geschlossenes Fenster und Internet

Dieser Auftrag läuft lokal auf dem Windows-PC. Lokale Entwicklung braucht den verfügbaren, wachen PC und die geöffnete Desktop-App; Modellkommunikation und Paketdownloads brauchen Internet, nicht zwingend WLAN (LAN/Hotspot geht auch). Bereits gestartete lokale Programme können teilweise ohne Netz weiterlaufen, daraus folgt keine autonome Offline-KI-Entwicklung. Schlaf/Ausschalten stoppt lokale Ausführung. Das Schliessen eines separaten Browser-Tabs ist etwas anderes als das Beenden der ausführenden Desktop-App.

Ein ausdrücklich gestarteter Codex-Cloud-Auftrag mit eingerichtetem Repository und Cloud-Umgebung kann bei ausgeschaltetem PC weiterlaufen. Lokale Dateien werden dadurch nicht automatisch übertragen. Cloud ist kein unbegrenzter Dauerbetrieb: Limits, Fehler, fehlende Freigaben und notwendige Antworten können stoppen. Offene Pflichtfragen blockieren den betroffenen Schritt; unabhängige Arbeiten können weitergehen. Ein Chatname „Work“ allein bestimmt den Ausführungsort nicht. Es wurde hier kein Cloud-Auftrag eingerichtet.

## Geprüfte Quellen

- Lokale/Cloud-Umgebungen: https://learn.chatgpt.com/docs/environments/modes
- Weiterarbeit bei schlafendem PC: https://learn.chatgpt.com/docs/environments/cloud-environments
- Lokale Aufgaben: https://learn.chatgpt.com/docs/dots/tasks-and-memory
- IndexedDB-Persistenz: https://dexie.org/docs/StorageManager
- FSRS-Bibliothek: https://open-spaced-repetition.github.io/ts-fsrs/guide/quick-start (die tatsächlich installierte API wird zusätzlich anhand ihrer Typen geprüft)
- Anki-Paketexport: https://docs.ankiweb.net/exporting.html
- AnkiConnect: https://git.sr.ht/~foosoft/anki-connect (Abruf hier blockiert; Details vor Implementierung erneut verifizieren)
