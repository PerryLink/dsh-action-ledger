# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

Plugin de livro-razão persistente de itens de ação entre reuniões para **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-action-ledger`). Extrai tarefas de forma idempotente a partir de atas, normaliza apelidos de responsáveis, agrupa por série de reuniões, compara sessões consecutivas, sinaliza atrasos crônicos e exporta resumos de progresso em Markdown.

## Instalação

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Integração no ecossistema**: Funciona em conjunto com `dsh-avbrief`, `dsh-dida` e `dsh-cal` para acompanhar todo o ciclo de reuniões.

## Ferramentas

Plugin somente de ferramentas (sem Web UI própria) que registra 5 ferramentas locais:

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `action_ingest_minutes` | R1 Escrita local | Extrai itens de ação, responsáveis (`@Nome` / `Owner:`) e prazos a partir de atas, gravando de forma idempotente por impressão digital de texto. |
| `action_diff_previous` | R0 Somente leitura | Compara o registro atual com a reunião anterior, listando itens adicionados, concluídos e ainda em aberto. |
| `action_list_overdue` | R0 Somente leitura | Lista itens atrasados e próximos do vencimento por dias de atraso e responsável, destacando adiamentos recorrentes. |
| `action_update_status` | R1 Escrita local | Atualiza status (`open` / `in_progress` / `blocked` / `done` / `cancelled`), motivo de bloqueio ou novo prazo (contabilizando adiamentos automaticamente). |
| `action_export_digest` | R1 Escrita local | Exporta um resumo de progresso em Markdown agrupado por responsável ou status. |

## Fluxo típico

1. **Registro pós-reunião**: Envie a ata para `action_ingest_minutes` para normalizar responsáveis e deduplicar itens automaticamente.
2. **Revisão pré-reunião**: Execute `action_diff_previous` e `action_list_overdue` para identificar pendências acumuladas e riscos de atraso crônico.
3. **Atualização e resumo**: Atualize o andamento com `action_update_status` e gere o resumo Markdown com `action_export_digest`.

## Configuração

Nenhuma chave de configuração do plugin é necessária. Todas as 5 ferramentas funcionam imediatamente com armazenamento JSON atômico (`.tmp -> rename`) sem dependências nativas.

## Segurança e privacidade

- **Política de rede**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. O plugin não faz chamadas externas e mantém todos os dados localmente.
- **Limite de segurança**: Executa apenas leitura/escrita local e geração de Markdown; nunca envia mensagens ou e-mails automaticamente.

## Documentação e licença

- Ficha de mercado em chinês: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado em inglês: [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas de tela: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 (consulte [LICENSE](LICENSE))
