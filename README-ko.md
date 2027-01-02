# dsh-action-ledger

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness(DSH 0.4.x)**용 회의 간 액션 아이템 영구 원장 플러그인(Cordis ID: `perrylink-action-ledger`)입니다. 회의록에서 실행 항목을 멱등 추출하고, 담당자 별칭 정규화, 회의 시리즈별 분류, 이전 회의 대비 변경 비교, 기한 초과 및 상습 지연 감지, Markdown 진행 요약 내보내기를 지원합니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-action-ledger
```

- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원), Node.js `^24.22.3 || >=26.13.1`.
- **생태계 연동**: `dsh-avbrief`, `dsh-dida`, `dsh-cal`과 함께 사용하면 회의 후속 관리를 일괄 구성할 수 있습니다.

## 도구 목록

독립 Web UI가 없는 도구 전용 플러그인이며 5개의 로컬 도구를 제공합니다.

| 도구 이름 | 위험 등급 | 기능 설명 |
| --- | --- | --- |
| `action_ingest_minutes` | R1 로컬 쓰기 | 회의록에서 액션 아이템, 담당자(`@이름` / `담당자:`), 마감일을 추출하여 텍스트 지문 기반으로 멱등 저장합니다. |
| `action_diff_previous` | R0 읽기 전용 | 현재 회의와 이전 회의 원장을 비교해 신규, 완료, 지속 미완료 항목을 출력합니다. |
| `action_list_overdue` | R0 읽기 전용 | 연체 일수와 담당자별로 기한 초과 및 임박 항목을 나열하고 반복 연기된 상습 지연 위험을 표시합니다. |
| `action_update_status` | R1 로컬 쓰기 | 상태(`open` / `in_progress` / `blocked` / `done` / `cancelled`), 차단 사유, 변경된 마감일을 갱신하고 연기 횟수를 자동 기록합니다. |
| `action_export_digest` | R1 로컬 쓰기 | 담당자별 또는 상태별로 묶은 Markdown 회의 진행 요약을 내보냅니다. |

## 주요 사용 흐름

1. **회의 후 적재**: 회의록을 `action_ingest_minutes`로 전달해 담당자 별칭을 정규화하고 중복 없이 원장에 기록합니다.
2. **차기 회의 전 점검**: `action_diff_previous`와 `action_list_overdue`로 이월 항목과 반복 지연 항목을 확인합니다.
3. **상태 갱신 및 요약**: `action_update_status`로 진행 상황을 반영한 뒤 `action_export_digest`로 공유용 Markdown 요약을 생성합니다.

## 설정

별도의 플러그인 설정 키가 필요하지 않습니다. 설치 즉시 5개 도구를 사용할 수 있으며 네이티브 의존성 없는 원자적 JSON(`.tmp -> rename`) 방식으로 로컬에 저장됩니다.

## 보안 및 개인정보

- **네트워크 정책**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. 외부 네트워크 요청을 보내지 않으며 모든 데이터는 로컬에만 보관됩니다.
- **동작 범위**: 로컬 원장 관리와 요약 생성만 수행하며 메신저나 이메일을 자동 발송하지 않습니다.

## 문서 및 라이선스

- 중국어 마켓 안내: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 영어 마켓 안내: [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 계획: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE) 참조)
