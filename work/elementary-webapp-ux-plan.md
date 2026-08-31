# 씨앗 이동 전략실 UX 개선 실행 계획

- 작성일: 2026-08-31
- 상태: 구현 완료·브라우저 회귀 통과
- 요청 모드: `full`
- 대상 학습자: 초등 3~4학년
- 기준선: `work/elementary-webapp-ux-audit.md`
- 언어 감사: `work/elementary-webapp-ux-language-audit.md`
- 시뮬레이션 결정: `work/elementary-webapp-ux-simulation-decision.md`

## 범위와 경계

- 기존 React/Vite/TypeScript와 결정적 결과 엔진을 유지합니다.
- P1/P2 결함과 작은 P3 접근성 중복을 순서대로 수정합니다.
- 새 패키지, 서버, 로그인, 개인정보 저장, Canvas/WebGL, 새 게임 엔진은 추가하지 않습니다.
- 새 이미지가 필요하지 않으므로 이미지 생성 도구를 호출하지 않습니다.
- VoiceOver 구현·검증은 수행하지 않습니다.
- 커밋·푸시·배포는 이 실행 범위에 포함하지 않습니다.

## 구현 순서

### 1. P1 — 근거 작성 화면을 좁은 화면에 맞게 복구

- 대상: `src/styles/seed-dispersal-mission.css`
- 내용: grid item의 `min-width`를 0으로 제한하고, 문장 블록이 긴 select의 intrinsic width에 끌려가지 않도록 줄바꿈·최대 폭을 정리합니다.
- 완료 기준: 320px·375px에서 document `scrollWidth === clientWidth`, 근거 완료 버튼과 도감 이동 버튼이 잘리지 않음.

### 2. P2 — 도감의 관찰-선택 상태를 설계와 일치

- 대상: `src/features/seed-dispersal-strategy-lab/SeedCard.tsx`, 관련 테스트·스타일
- 내용: 단서 목록은 `씨앗 단서 열기` 전에는 숨기고, 열면 단서와 이동 방식 선택을 함께 보여 줍니다. 현재 카드 하나에만 pulse하는 순차 흐름은 유지합니다.
- 완료 기준: 초기에는 단서 텍스트가 DOM에 없고, 열기 후 모든 단서·방식 선택이 나타나며 오답 후 정답 회복이 유지됩니다.

### 3. P2 — 단계 전환 시 이전 단계 피드백 제거

- 대상: `src/features/seed-dispersal-strategy-lab/useDispersalState.ts`, 훅/경로 테스트
- 내용: 전략 결과의 성공 안내가 근거·보고서 단계까지 남지 않도록 단계 전환에서 단계 전용 feedback을 정리합니다.
- 완료 기준: 결과 화면에서는 성공 안내가 보이고, 근거 첫 화면에서는 빈칸 개수 안내만 보이며, 보고서에는 결과 성공 status가 중복되지 않습니다.

### 4. P2/P3 — 학습자 언어와 accessible name 정리

- 대상: `src/pages/HomePage.tsx`, `src/data/displayLabels.ts`, `src/data/dispersalMissions.ts`, `src/features/seed-dispersal-strategy-lab/EvidenceSentenceBuilder.tsx`, `src/components/LabBrandMark.tsx`, `src/components/LabProgress.tsx`
- 내용: 긴 첫 안내와 선택지 표현을 쉬운 말로 다듬고, 브랜드·진행 내비게이션의 중복 accessible name을 제거합니다. 내부 키는 유지합니다.
- 완료 기준: 화면 문구가 한국어 학습자 말투로 읽히고, 내부 토큰이 노출되지 않으며, 진행 상태와 핵심 버튼 이름이 기존 기능보다 모호해지지 않습니다.

### 5. P2 — 디자인 토큰 계층 정리

- 대상: `src/styles/seed-dispersal-strategy-lab.css`, `src/styles/seed-dispersal-layout.css`, `src/styles/seed-dispersal-mission.css`
- 내용: `design-system`의 primitive → semantic → component 계층을 적용합니다. 기존 초원 색·명암·focus ring·CTA pulse는 유지하고 반복 raw 값은 토큰으로 치환합니다.
- 완료 기준: 공통 색·표면·경계·focus·radius·shadow 목적이 토큰 이름으로 드러나고, 시각 회귀가 없습니다.

## 검증 순서

1. 변경 전후 focused tests: `SeedCard`, `MissionPage`, `useDispersalState`, `LabProgress` 및 새 반응형 회귀 검증
2. `npm run check`
3. 로컬 브라우저 같은 시나리오: 홈 → 도감 오답/회복 → 미션 1 두 조건 비교 → 미션 5 결과 → 근거 빈칸/완료 → 보고서
4. viewport 320×800, 375×812, 1280×900에서 페이지 가로 overflow와 CTA 터치 영역 확인
5. `prefers-reduced-motion`에서 pulse가 정적 outline으로 대체되는지 확인
6. 잘못된 경로와 업데이트 내역 모달 재확인

## 라우트 계약

```text
route=design-system
observed-statuses=ui-ux-pro-max:filesystem-only,design-system:runtime-available,impeccable:runtime-available,product-design:audit:runtime-available,design-review:runtime-available,qa:runtime-available,built-in:built-in
action=continue
fallback-reason=앞선 후보가 현재 턴에 runtime-available이 아니어서 첫 fallback을 선택했습니다.
```

## 수용 기준

- 학습자는 단서 없이 이동 방식 이름을 먼저 강요받지 않습니다.
- 학습자는 한 조건만 바꾸어 최소 두 결과를 비교할 수 있습니다.
- 학습자는 375px에서도 근거 문장 네 개를 완성하고 제출할 수 있습니다.
- 중요한 다음 단계에는 `gi-pulse`, reduced-motion에서는 정적 대체가 있습니다.
- 결과는 가상 씨앗·가상 조건의 결정적 모형으로 남습니다.
- 파일별 500줄 제한, 기존 사용자 변경 보존, 외부 배포 미실행 경계를 지킵니다.

## 실행 결과 (2026-08-31)

- P1 근거 작성 overflow 수정: 375px에서 page `scrollWidth=clientWidth=360`, builder 폭 340px.
- 도감 단서 단계화: 열기 전 단서가 DOM에 없고, 열기 후 단서·방식 선택·오답 회복을 확인했습니다.
- 단계 피드백 정리: 미션 5 결과 성공 안내가 근거·보고서 단계에 남지 않습니다.
- 학습자 언어·접근성: 홈 안내, 꼬투리 조건, 도착 라벨을 정리하고 브랜드·진행 내비게이션의 중복 이름을 줄였습니다.
- 디자인 토큰: primitive·semantic·component 계층과 modal z-index를 추가하고 기존 초원 톤을 유지했습니다.
- 자동 검증: `npm run check` 통과(19개 테스트 파일, 69개 테스트), `npm audit --omit=dev --audit-level=high` 통과.
- 브라우저 검증: 320px 홈·근거, 375px 근거·보고서, 1280px 홈과 오답 회복·2회 비교·보고서 제출 경로 통과.
- 의도적 미실행: VoiceOver, 새 이미지 생성, 새 시뮬레이션 엔진, 커밋·푸시·배포.
