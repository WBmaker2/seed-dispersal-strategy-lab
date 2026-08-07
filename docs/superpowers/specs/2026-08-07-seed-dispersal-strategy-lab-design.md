# 씨앗 이동 전략실 — Design Spec

| 항목 | 내용 |
|---|---|
| 상태 | 설계 승인됨 (브레인스토밍 완료) |
| 작성일 | 2026-08-07 |
| 근거 MVP | `2026-08-07-seed-dispersal-strategy-lab-mvp.md` |
| 대상 | 초등 3~4학년 과학 · 씨앗 이동 방식과 분포 비교 |
| 스택 | Vite + React + TypeScript (서버 없음) |
| 시각 톤 | 부드러운 초원 연구소 (연한 초록·이끼톤, 둥근 카드) |
| 네비게이션 | 미션 중심 라우트 |

## 1. 목표

학생은 가상 씨앗의 모양 단서를 관찰하고, 바람·물·동물·탄성 꼬투리 중 이동 방식을 연결한 뒤, **한 번에 한 조건만** 바꿔 이동 거리와 분포 모양을 비교한다. `멀리 이동`과 `넓게 퍼짐·새 장소 도달`이 항상 같지 않음을 자료로 설명한다.

식물 성장 기록, 환경 점수, 먹이망, 마찰 실험과 중복되지 않는다. 학습 단위는 `구조·방식 → 조건 조작 → 경로·분포 관찰 → 번식 전략 설명`이다.

## 2. 범위

### In scope (MVP)

- 시작 화면(연구소 안내 + 업데이트 내역)
- 미션 0: 씨앗 이동 방식 도감
- 미션 1~4: 바람 평원, 물가 흐름, 동물 길, 탄성 꼬투리
- 미션 5: 씨앗 이동 전략 회의
- 전략 보고서(문장 조립 + 텍스트 복사)
- 결정적 결과 테이블 재생, 변인 통제, 피드백 규칙
- `gi-pulse` 단계 CTA + `prefers-reduced-motion` 대체
- 키보드·터치(44px+)·색 비의존 라벨·작은 화면 단계형 UX

### Out of scope

- 서버, 로그인, DB, 개인정보 저장
- 무작위 물리 엔진
- 실제 지역·식물 사진·위치 정보
- 성장 일지, 오염/환경 점수, 먹이망, 마찰 실험
- 화약·불·압력·실물 씨앗 발사 표현
- 커밋·푸시·배포(사용자 별도 요청 시에만)

## 3. 아키텍처

```text
src/
  data/
    seedCards.ts
    dispersalMissions.ts
    dispersalResults.ts
    feedbackRules.ts
  features/seed-dispersal-strategy-lab/
    SeedDispersalStrategyLabApp.tsx
    SeedCard.tsx
    ConditionPanel.tsx
    DispersalMap.tsx
    ResultComparison.tsx
    StrategyReport.tsx
    useDispersalState.ts
  lib/
    dispersalEngine.ts
    distributionSummary.ts
    accessibilityLabels.ts
  styles/
    seed-dispersal-strategy-lab.css
```

- 단일 소스 파일 **500줄 이하**.
- 결과 엔진·분포 요약·화면·pulse 상태를 분리.
- 라우트:

| 경로 | 역할 |
|---|---|
| `/` | 시작 · 업데이트 내역 |
| `/catalog` | 미션 0 도감 |
| `/mission/:id` | 미션 1~5 워크플로 |
| `/report` | 전략 보고서 |

학습 루프: 시작 → 도감 → 미션 1~4 → 전략 회의 → 보고서.  
- `kind: 'dispersal'` 미션 내부: `observe → predict → condition → run → compare → (next|report)`.
- `kind: 'strategy'`(미션 5): `readGoal → chooseSeedAndMode → showFixedResult → evidence → report` (§5).

## 4. 데이터 모델

MVP 문서의 타입을 기반으로 하되, 본 스펙의 확장 필드를 기준으로 구현한다.

- `DispersalMode`: `wind | water | animal | pod`
- `SeedCard`: id, name, mode, shapeClues, habitat, description
- `DispersalCondition`: windStrength/Direction, waterFlow, animalPath, podElasticity, obstacleLevel
- `DispersalResult`: conditionKey, mean/max distance, distribution, landingZones, explanation
- `DispersalMission`: id, title, seedIds, `kind: 'dispersal' | 'strategy'`, fixedConditions, variableKey (dispersal만 필수), acceptedComparisons, evidencePrompts, 전략 미션은 `strategyGoal` 추가

충돌 시: MVP 문구보다 **본 design 스펙**을 우선한다(예: 미션 2는 `waterFlow`만 조작).

## 5. 판정·변인 규칙

1. `getDispersalResult(mission, seedId, condition)`는 `makeConditionKey`로 검수 테이블을 조회한다. 같은 입력 → 같은 출력.
2. `kind: 'dispersal'` 미션마다 `variableKey` 하나만 학생 조작. 나머지는 잠금 배지·고정 문장.
3. 두 조건을 동시에 바꾸려 하면: `무엇 때문에 달라졌는지 알기 어려워요` 후 차단.
4. 결과 누락은 개발 검수 오류로 취급. 학생 UI에는 절차 중심 안내만.
5. 분포: `cluster | directional | wide | pathway | multiPoint`. 거리가 길어도 한곳에 모이면 `wide`가 아니다.
6. 안전 언어: `폭발` 대신 `꼬투리의 탄성으로 씨앗이 튕김`. 일반화 시 `이 가상 씨앗과 조건에서` 범위 문구.

미션별 변인·흐름:

| 미션 | kind | 학생 조작 | 잠금 |
|---|---|---|---|
| 1 바람 평원 | dispersal | `windStrength` (gentle ↔ strong) | 바람 방향 등 나머지 |
| 2 물가 흐름 | dispersal | **`waterFlow`만** (slow ↔ fast) | `obstacleLevel: 'none'`, 흐름 방향 |
| 3 동물 길 | dispersal | `animalPath` (short / medium / long) | 나머지. `long` 결과의 분포를 `multiPoint`·`pathway`로 두어 갈림길·여러 장소 퍼짐을 표현(별도 enum 값 없음) |
| 4 탄성 꼬투리 | dispersal | `podElasticity` | 나머지 |
| 5 전략 회의 | strategy | 목표 확인 후 **씨앗·이동 방식 선택** + 근거 문장 | 환경 조건 전부 고정. 조건 패널·`variableKey` 없음 |

### 미션 5 (strategy) 전용 규칙

- 단계: `readGoal → chooseSeedAndMode → showFixedResult → evidence → report` (공통 dispersal 단계와 분리).
- 고정 `condition`으로 `getDispersalResult`를 호출해 선택한 씨앗의 거리·분포·도착 구역을 보여 준다.
- 정답 여부는 거리 최대값이 아니라 `strategyGoal` + `acceptedComparisons`(예: 하류 습지 도달, 여러 곳 퍼짐)와 선택 mode/seed·landingZones 일치로 부분 인정한다.
- `/mission/5`는 동일 라우트를 쓰되 `mission.kind === 'strategy'`일 때 전략 UI를 렌더한다.

## 6. UI / UX

- **톤:** 부드러운 초원 연구소 — 연한 초록·이끼, 둥근 카드, 관찰 친화. 보라 그라데이션·크림+테라코타·신문형 레이아웃 회피.
- **시작:** 제목 `씨앗 이동 전략실`, 가상 연구소 안내, 업데이트 내역 버튼.
- **도감:** 모양 단서 우선, 방식 이름은 단서 확인 후 공개. `이 가상 카드에서는` 범위 표시.
- **미션:** 조건 패널 + 이동 지도. 드래그로 씨앗을 옮기지 않음. 검수된 결과 재생만.
- **비교:** 평균·최대 거리와 분포 모양을 표와 지도로 분리 표시.
- **보고서:** 문장 틀 조립 + 선택적 자유 입력. 복사만. 이름·실위치 저장 없음.
- **gi-pulse:** 단계별 핵심 CTA에만(MVP §12.2와 동일: 단서 열기 → 조건 정하기 → 이동 실행 → 결과 비교 → 보고서 제출). reduced-motion 시 정적 테두리 + `다음 단계` 라벨.
- **피드백 문구:** MVP §11.1 표를 `feedbackRules.ts`에 이식. 절차 중심 문구 유지(`틀렸어요` 지양).
- **반응형:** 와이드는 패널|지도, 좁은 화면은 세로 단계형 + 현재 조건 상단 고정.
- **접근성:** 색만으로 구분 금지, 44px+ 터치, 키보드 전 흐름, 낭독기 라벨(예: `솜털 씨앗, 바람 이동, 평균 거리 6칸, 한 방향 분포`).

고정 안내 문장:

> 씨앗이 부모 식물에서 다른 곳으로 이동하면 새로운 장소에서 자랄 기회가 생길 수 있습니다.

## 7. 상태

`useDispersalState`가 관리:

- `step`(dispersal 또는 strategy 단계 유니온), `selectedSeedId`, `predictedMode`, `condition`, `runs[]`, `feedback`, `pulseTarget`
- strategy 미션에서는 `strategyGoal` 표시용 읽기 전용 + 선택 mode 검증 상태
- 새로고침 시 초기화(영속 저장 없음)

## 8. 검증

- **단위:** 결정성, 변인 격리, 잠금 조건, 이중 변경 경고, 수치·분포 일치.
- **콘텐츠:** 모양·방식·설명 일치, 안전 용어, 거리≠퍼짐 미션 ≥1, 성장앱 오해 문구 없음, 파일 ≤500줄.
- **UI 스모크:** 전체 흐름, 초기화/다시보기, 업데이트 내역, 키보드, pulse/reduced-motion, 모바일 단계형, 오프라인(파일) 초기 상태.

## 9. 완료 조건

위 In scope가 모두 동작하고, MVP 문서 §21 완료 조건과 충돌하지 않으면 MVP 완료로 본다. 과학 콘텐츠는 가상 카드·고정 결과로 한정하며 실제 종 일반화를 주장하지 않는다.

## 10. 구현 순서 (계획 단계로 넘길 항목)

1. Vite+React+TS 스캐폴드 및 초원 톤 베이스 스타일
2. data 테이블(씨앗·미션·결과·피드백) 작성
3. dispersalEngine + 단위 테스트
4. 라우트·시작·도감
5. 미션 1~4 조건/지도/비교
6. 미션 5 + 전략 보고서
7. gi-pulse·a11y·업데이트 내역·모바일
8. 스모크·콘텐츠 검수

커밋·배포는 사용자 요청 시에만 수행한다.
