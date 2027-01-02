# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

Plugin de registro persistente de elementos de acción entre reuniones para **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-action-ledger`). Extrae tareas de forma idempotente desde actas de reunión, normaliza alias de responsables, agrupa por serie de reuniones, compara sesiones consecutivas, detecta vencimientos y retrasos crónicos, y exporta resúmenes de progreso en Markdown.

## Instalación

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Integración en el ecosistema**: Se combina con `dsh-avbrief`, `dsh-dida` y `dsh-cal` para cubrir todo el flujo de seguimiento de reuniones.

## Herramientas

Plugin solo de herramientas (sin Web UI independiente) que registra 5 herramientas locales:

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `action_ingest_minutes` | R1 Escritura local | Extrae tareas, responsables (`@Nombre` / `Owner:`) y fechas límite desde actas, guardándolas de forma idempotente por huella de texto en series de reuniones. |
| `action_diff_previous` | R0 Solo lectura | Compara el registro actual con la reunión anterior para mostrar elementos añadidos, completados y aún abiertos. |
| `action_list_overdue` | R0 Solo lectura | Lista elementos vencidos y próximos a vencer por días de atraso y responsable, marcando los que sufren aplazamientos repetidos. |
| `action_update_status` | R1 Escritura local | Actualiza el estado (`open` / `in_progress` / `blocked` / `done` / `cancelled`), el motivo de bloqueo o la nueva fecha límite (contando prórrogas automáticamente). |
| `action_export_digest` | R1 Escritura local | Exporta un resumen de progreso en Markdown agrupado por responsable o estado. |

## Flujo habitual

1. **Registro tras la reunión**: Pasa las actas a `action_ingest_minutes` para normalizar responsables y evitar duplicados por huella de texto.
2. **Revisión previa a la siguiente sesión**: Ejecuta `action_diff_previous` y `action_list_overdue` para detectar pendientes arrastrados y retrasos crónicos.
3. **Actualización y resumen**: Registra avances o bloqueos con `action_update_status` y genera el resumen Markdown con `action_export_digest`.

## Configuración

No requiere claves de configuración a nivel de plugin. Las 5 herramientas funcionan de inmediato sobre almacenamiento JSON atómico (`.tmp -> rename`) sin dependencias nativas.

## Seguridad y privacidad

- **Política de red**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. No realiza peticiones de red salientes y conserva todos los datos en local.
- **Límite de seguridad**: Solo opera sobre el registro local y genera Markdown; nunca envía mensajes ni correos automáticamente.

## Documentación y licencia

- Ficha de mercado en chino: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado en inglés: [docs/MARKET-en.md](docs/MARKET-en.md)
- Plan de capturas de pantalla: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 (ver [LICENSE](LICENSE))
