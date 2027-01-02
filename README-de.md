# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

Sitzungsübergreifendes, persistentes Aufgaben-Ledger-Plugin für **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-action-ledger`). Extrahiert Aufgaben idempotent aus Besprechungsprotokollen, normalisiert Verantwortlichen-Aliase, gruppiert nach Terminserien, vergleicht aufeinanderfolgende Sitzungen, erkennt Überfälligkeiten sowie chronische Terminverschiebungen und exportiert Markdown-Fortschrittsberichte.

## Installation

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Ökosystem**: Lässt sich nahtlos mit `dsh-avbrief`, `dsh-dida` und `dsh-cal` für einen durchgängigen Meeting-Workflow kombinieren.

## Werkzeuge

Reines Tool-Plugin (ohne eigene Web UI) mit 5 lokalen Werkzeugen:

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `action_ingest_minutes` | R1 Lokales Schreiben | Extrahiert Aufgaben, Verantwortliche (`@Name` / `Owner:`) und Fristen aus Protokollen und speichert sie per Text-Fingerprint idempotent in Terminserien. |
| `action_diff_previous` | R0 Nur Lesen | Vergleicht das aktuelle Ledger mit der vorherigen Sitzung und zeigt neue, erledigte und dauerhaft offene Punkte. |
| `action_list_overdue` | R0 Nur Lesen | Listet überfällige und bald fällige Punkte nach Verzugstagen und Verantwortlichen auf und markiert mehrfach verschobene Aufgaben. |
| `action_update_status` | R1 Lokales Schreiben | Aktualisiert Status (`open` / `in_progress` / `blocked` / `done` / `cancelled`), Blocker-Grund oder verschobene Frist inkl. automatischer Zählung der Verschiebungen. |
| `action_export_digest` | R1 Lokales Schreiben | Exportiert eine nach Verantwortlichen oder Status gruppierte Markdown-Fortschrittsübersicht. |

## Typischer Ablauf

1. **Nachbereitung**: Protokoll über `action_ingest_minutes` einlesen, um Aliase zu vereinheitlichen und Duplikate zu vermeiden.
2. **Vorbereitung des nächsten Termins**: Mit `action_diff_previous` und `action_list_overdue` offene Altlasten und chronische Verzögerungen prüfen.
3. **Statuspflege & Export**: Fortschritt per `action_update_status` aktualisieren und mit `action_export_digest` als Markdown zusammenfassen.

## Konfiguration

Es sind keine Plugin-Konfigurationsschlüssel erforderlich. Alle 5 Werkzeuge funktionieren direkt über atomare JSON-Dateien (`.tmp -> rename`) ohne native Abhängigkeiten.

## Sicherheit & Datenschutz

- **Netzwerkrichtlinie**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. Das Plugin sendet keine ausgehenden Netzwerkanfragen; alle Daten verbleiben lokal.
- **Sicherheitsgrenze**: Führt ausschließlich lokale Ledger-Operationen und Markdown-Exporte aus und versendet niemals automatisch Nachrichten oder E-Mails.

## Dokumentation & Lizenz

- Chinesische Marktbeschreibung: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Englische Marktbeschreibung: [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 (siehe [LICENSE](LICENSE))
