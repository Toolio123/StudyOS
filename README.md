# StudyOS

Persönliche, lokal speichernde Lernplattform für Schule, Studium und lebenslanges Lernen.

## Einrichtung

Node.js 24 und pnpm 11 verwenden.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Die Vorschau läuft unter http://localhost:4173/. Lerndaten liegen im jeweiligen Browserprofil und werden nicht durch Git übertragen.

## Weiterentwicklung in Codex Cloud

Vor Änderungen ARCHITEKTUR.md und STATUS.md lesen. Der Nutzer hat die Einrichtung einer Cloud-Umgebung beauftragt, damit Entwicklungsaufträge unabhängig von seinem eingeschalteten PC ausgeführt werden können. Dies ersetzt den bisherigen lokalen Ausführungsort; die fachliche Architektur bleibt zunächst bestehen.

Zuerst die vorhandenen Tests und den Build in der neuen Umgebung erneut ausführen. Die noch offene M1-Browserprüfung einschliesslich Reload, JSON-Export/Restore und echtem Offline-Neustart des Produktionsbuilds abschliessen. Erst nach bestandener Prüfung M1 abnehmen und weitere Meilensteine bearbeiten. Vorhandene Testberichte sind Übergabeangaben und müssen in der neuen Umgebung bestätigt werden.

Die Cloud-Entwicklungsumgebung ist kein Hosting der fertigen App und synchronisiert keine Lerndaten. Ergebnisse werden im Repository gesichert und anschliessend lokal übernommen. Kein unbegrenzter autonomer Dauerbetrieb wird vorausgesetzt.
