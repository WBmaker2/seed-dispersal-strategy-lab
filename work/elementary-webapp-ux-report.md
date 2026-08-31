# 씨앗 이동 전략실 개선 보고서

- 보고일: 2026-08-31
- 모드: `full`
- 프로젝트: `/Volumes/ External Drive 256G/Dev2/cursor/seed-dispersal-strategy-lab`
- 학습자: 초등 3~4학년
- 기준선·계획: `work/elementary-webapp-ux-audit.md`, `work/elementary-webapp-ux-plan.md`

## 결과

미션 5의 핵심 학습 단계가 좁은 화면에서도 막히지 않도록 복구했습니다. 도감은 단서를 실제로 연 뒤 이동 방식을 고르게 되었고, 결과 단계의 성공 안내가 다음 단계에 남지 않도록 정리했습니다. 홈·조건·보고서 문구와 accessible name도 함께 다듬었습니다.

## 변경 사항

| 분야 | 변경 |
|---|---|
| 코드·상태 | 단계 전환 시 이전 단계 feedback을 지우고, 잘못된 미션 번호에도 브랜드·시작·도감 복구 경로를 제공합니다. |
| 학습 흐름 | 도감 단서 목록을 `씨앗 단서 열기` 뒤에 공개하고 기존 오답→정답 회복을 유지합니다. |
| 콘텐츠 | 홈 안내를 어린 학습자 말투로 정리하고 `꼬투리가 튕기는 힘`, `도착한 곳`처럼 뜻이 바로 드러나는 표현을 사용했습니다. |
| 결과 해석 | 지도 아래에 “가상 실험에서 비교하기 위한 값”이라는 경계를 표시했습니다. |
| 반응형 UI | 근거 문장 grid/select가 긴 선택지의 intrinsic width로 부모를 밀지 않도록 `min-width: 0`, 줄바꿈, 최대 inline 폭을 적용했습니다. |
| 접근성 | 브랜드의 중복 이름을 제거하고 진행 내비게이션과 목록의 이름을 구분했습니다. 핵심 버튼은 기존 44px 이상·focus-visible·`gi-pulse` 계약을 유지합니다. |
| 디자인 시스템 | CSS에 primitive → semantic → component 토큰 계층, 공유 modal z-index·색·표면·seed 색 토큰을 추가했습니다. |
| 업데이트 기록 | 화면의 `업데이트 내역`에 2026-08-31 개선 항목을 추가했습니다. |

## 브라우저 회귀 증거

로컬 주소: `http://127.0.0.1:4174/seed-dispersal-strategy-lab/`

| 시나리오 | 결과 |
|---|---|
| 홈 320px | `clientWidth=305`, `scrollWidth=305`, CTA가 화면 안에 표시됨 |
| 도감 | 초기 단서 숨김 → 단서 열기 → 잘못된 방식 피드백 → 네 카드 정답 → 미션 1 링크 활성화 |
| 미션 1 | 첫 실행 후 다음 미션 잠금, 조건 변경 후 두 번째 실행에서 미션 2 링크 활성화, 결과 표 2행 |
| 미션 5 결과 | 물주머니 씨앗·물 선택 시 하류 습지 도착, 가상 모형 안내 표시 |
| 미션 5 근거 375px | page `scrollWidth=360`, builder `width=340`, 가로 overflow 없음 |
| 미션 5 근거 320px | page `scrollWidth=305`, builder `width=285`, 완료 CTA 285×54px |
| 보고서 375px | page `scrollWidth=360`, report `width=340`, 저장된 4문장 표시 |
| 업데이트 내역 | 새 항목 표시, 모달 닫은 뒤 원래 버튼으로 포커스 복귀 |
| 잘못된 주소 | `#/mission/999`에서 브랜드·시작 화면·도감 복구 경로 표시 |
| 콘솔 | 브라우저 error/warning 0건 |

## 자동 검증

- `npm run check`: 통과
  - TypeScript typecheck 통과
  - ESLint 통과
  - Vitest 19개 파일 / 69개 테스트 통과
  - Vite production build 통과
- `npm audit --omit=dev --audit-level=high`: high 취약점 0건
- 소스 파일 최대 길이: 446줄 CSS, 293줄 TSX로 500줄 제한 이내
- reduced-motion: 기존 `gi-pulse` 정적 outline 대체 규칙을 유지

## 스킬·도구 결정

- Stage 0 라우트: `design-system` runtime-available. `ui-ux-pro-max`는 filesystem-only라 선택하지 않았습니다.
- 구현 기준: 기존 프로젝트를 유지하는 `redesign-existing-projects` 지침을 적용했습니다.
- 브라우저: Codex 인앱 브라우저로 DOM·계산 폭·스크린샷을 확인했습니다.
- 시뮬레이션: `not-needed`. 기존 결정적 React + DOM/SVG 모식 지도가 학습 목표에 충분합니다.
- 이미지: 새 이미지가 필요한 화면이 아니므로 `imagegen`을 호출하지 않고 기존 CSS/SVG 도식을 보존했습니다.
- VoiceOver: 사용자 지침에 따라 구현·검증하지 않았습니다.

## 증거 이미지

![개선 후 홈 320px](/Volumes/ External Drive 256G/Dev2/cursor/seed-dispersal-strategy-lab/work/evidence/after-home-320.jpg)

![개선 후 미션 1 비교 320px](/Volumes/ External Drive 256G/Dev2/cursor/seed-dispersal-strategy-lab/work/evidence/after-mission1-compare-320.jpg)

![개선 후 미션 5 근거 375px](/Volumes/ External Drive 256G/Dev2/cursor/seed-dispersal-strategy-lab/work/evidence/after-mission5-evidence-375.jpg)

![개선 후 전략 보고서 375px](/Volumes/ External Drive 256G/Dev2/cursor/seed-dispersal-strategy-lab/work/evidence/after-report-375.jpg)

## 확인 링크

- [학습자 결과 확인용 공개 앱](https://wbmaker2.github.io/seed-dispersal-strategy-lab/)
- [HVC 등록·관리 화면](https://hongs-vibe-coding-lab.vercel.app/admin)
- [GitHub 저장소](https://github.com/WBmaker2/seed-dispersal-strategy-lab)

이번 변경은 로컬에서 구현·검증했으며 커밋·푸시·배포는 실행하지 않았습니다. 따라서 위 공개 앱 링크는 기존 배포 결과 확인용이고, 이번 개선을 공개 주소에 반영하려면 별도 release gate가 필요합니다.

## 라우트 계약

```text
route=design-system
observed-statuses=ui-ux-pro-max:filesystem-only,design-system:runtime-available,impeccable:runtime-available,product-design:audit:runtime-available,design-review:runtime-available,qa:runtime-available,built-in:built-in
action=continue
fallback-reason=앞선 후보가 현재 턴에 runtime-available이 아니어서 첫 fallback을 선택했습니다.
```
