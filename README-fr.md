# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

Plugin de registre persistant des actions inter-réunions pour **DeepSeek Harness (DSH 0.4.x)** (Cordis ID : `perrylink-action-ledger`). Il extrait de manière idempotente les actions depuis vos comptes rendus, normalise les alias de responsables, classe par série de réunions, compare deux sessions successives, signale les retards chroniques et exporte des synthèses Markdown.

## Installation

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Écosystème** : S'associe naturellement à `dsh-avbrief`, `dsh-dida` et `dsh-cal` pour un suivi complet des réunions.

## Outils

Plugin uniquement composé d'outils (sans Web UI dédiée) enregistrant 5 outils locaux :

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `action_ingest_minutes` | R1 Écriture locale | Extrait les actions, responsables (`@Nom` / `Owner:`) et échéances d'un compte rendu avec déduplication par empreinte textuelle. |
| `action_diff_previous` | R0 Lecture seule | Compare le registre courant à la réunion précédente pour afficher les actions ajoutées, terminées et toujours ouvertes. |
| `action_list_overdue` | R0 Lecture seule | Liste les actions en retard ou imminentes par jours de retard et responsable, en signalant les reports répétés. |
| `action_update_status` | R1 Écriture locale | Met à jour le statut (`open` / `in_progress` / `blocked` / `done` / `cancelled`), le blocage ou la nouvelle échéance (avec comptage automatique des reports). |
| `action_export_digest` | R1 Écriture locale | Exporte une synthèse Markdown d'avancement regroupée par responsable ou par statut. |

## Utilisation typique

1. **Ingestion après réunion** : Passez le compte rendu à `action_ingest_minutes` pour normaliser les responsables et enregistrer sans doublon.
2. **Revue avant la séance suivante** : Appelez `action_diff_previous` et `action_list_overdue` pour repérer les actions reportées et les retards chroniques.
3. **Suivi et synthèse** : Actualisez l'état avec `action_update_status`, puis exportez la synthèse Markdown via `action_export_digest`.

## Configuration

Aucune clé de configuration n'est requise. Les 5 outils fonctionnent immédiatement avec un stockage JSON atomique (`.tmp -> rename`) sans dépendance native.

## Sécurité et confidentialité

- **Politique réseau** : `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. Aucune requête réseau sortante n'est émise par le plugin ; toutes les données restent locales.
- **Périmètre de sûreté** : Limité au registre local et à l'export Markdown ; n'envoie jamais automatiquement de messages ou d'e-mails.

## Documentation et licence

- Fiche marché en chinois : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché en anglais : [docs/MARKET-en.md](docs/MARKET-en.md)
- Scénario de captures d'écran : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 (voir [LICENSE](LICENSE))
