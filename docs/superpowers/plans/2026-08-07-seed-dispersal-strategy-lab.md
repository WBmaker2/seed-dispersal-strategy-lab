# 씨앗 이동 전략실 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.  
> **UI tone:** Follow design spec meadow lab look; when polishing screens, prefer @open-design-web-prototype patterns for educational single-page flows.  
> **Git:** Repo may be uninitialized. `git init` once in Task 1. **Do not commit/push/deploy unless the user explicitly asks** (spec out of scope). Commit steps below are optional checkpoints — skip if user has not approved commits.

**Goal:** 초등 3~4학년용 브라우저 앱으로, 가상 씨앗의 이동 방식·조건·거리·분포를 미션 0~5까지 서버 없이 비교·설명하게 한다.

**Architecture:** Vite + React + TypeScript SPA. 검수된 `dispersalResults` 테이블을 `dispersalEngine`이 결정적으로 조회한다. 미션 `kind: 'dispersal' | 'strategy'`로 워크플로를 분기하고, 화면은 `/`, `/catalog`, `/mission/:id`, `/report` 라우트로 나눈다.

**Tech Stack:** Vite, React 19, TypeScript, React Router, Vitest (+ Testing Library), CSS (초원 톤, `gi-pulse`)

**Spec:** `docs/superpowers/specs/2026-08-07-seed-dispersal-strategy-lab-design.md` (충돌 시 design > MVP 문서)

> 구현 상태: 초기 MVP는 구현되었고, 2026-08-22 개선 계획의 학습 흐름·안정성·CI·UI 작업까지 반영했습니다. 최신 파일별 실행 순서와 검증 결과는 `docs/superpowers/plans/2026-08-22-seed-dispersal-strategy-lab-improvements.md`에 기록합니다.

---

## File map

| Path | Responsibility |
|---|---|
| `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html` | 툴체인 |
| `src/main.tsx`, `src/App.tsx` | 부트스트랩·라우터 |
| `src/types/dispersal.ts` | 공유 타입 (`kind`, strategy 필드 포함) |
| `src/data/seedCards.ts` | 씨앗 4장 |
| `src/data/dispersalMissions.ts` | 미션 0~5 정의 |
| `src/data/dispersalResults.ts` | conditionKey → 고정 결과 |
| `src/data/feedbackRules.ts` | 피드백 문구 |
| `src/data/changelog.ts` | 업데이트 내역 |
| `src/lib/dispersalEngine.ts` | 키 생성·결과 조회·변인 잠금 검사 |
| `src/lib/distributionSummary.ts` | 분포 한글 라벨·비교 요약 |
| `src/lib/accessibilityLabels.ts` | 낭독기용 문장 |
| `src/lib/strategyJudge.ts` | 미션 5 부분 인정 |
| `src/features/.../useDispersalState.ts` | 단계·조건·runs·pulse |
| `src/features/.../SeedCard.tsx` 등 | UI 컴포넌트 |
| `src/pages/HomePage.tsx` 등 | 라우트 페이지 |
| `src/styles/seed-dispersal-strategy-lab.css` | 초원 톤 + pulse |
| `src/**/*.test.ts(x)` | Vitest |

**Rule:** 소스 파일당 ≤500줄. 미션 2 변인은 **`waterFlow`만** (`obstacleLevel: 'none'` 잠금).

### Canonical vocabulary (mission 5 matching)

Use these **exact** strings everywhere (`landingZones`, `strategyGoal`, `acceptedComparisons`):

| Token | Meaning |
|---|---|
| `zone:windPlain` | 바람 평원 |
| `zone:waterEdge` | 물가 |
| `zone:downstreamWetland` | 하류 습지 |
| `zone:animalTrail` | 동물 길 |
| `zone:podGarden` | 꼬투리 화단 |
| `zone:offMap` | 지도 밖(기록 없음) |
| `goal:reachDownstreamWetland` | 하류 습지에 도달 |
| `goal:spreadMultiPoint` | 여러 곳에 퍼짐 |
| `goal:followAnimalTrail` | 동물 길 주변에 퍼짐 |
| `goal:farTravel` | 멀리 이동 |
| `mode:wind` / `mode:water` / `mode:animal` / `mode:pod` | 이동 방식 (acceptedComparisons용) |

UI는 token → 한글 라벨 맵으로만 표시. `judgeStrategyChoice`는 token 일치로 판정.

---

### Task 1: 스캐폴드

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `.gitignore`
- Create: `vitest` 설정은 `vite.config.ts`에 `test: { environment: 'jsdom', globals: true }`

- [ ] **Step 1: Vite React-TS 프로젝트 생성**

Run (project root):

```bash
npm create vite@latest . -- --template react-ts
```

이미 파일이 있으면 템플릿이 거부될 수 있음 → 수동으로 동일 구조 파일을 만든다.

- [ ] **Step 2: 의존성 설치**

```bash
npm install
npm install react-router-dom
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 3: `.gitignore`에 추가**

```
node_modules
dist
.superpowers
.DS_Store
```

- [ ] **Step 4: `vite.config.ts`에 Vitest + path 확인**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
```

- [ ] **Step 5: `src/test/setup.ts`**

```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 6: `npm run dev`로 빈 앱이 뜨는지 확인**

Expected: Vite dev server starts without errors.

- [ ] **Step 7 (optional commit):** only if user asked — `chore: scaffold vite react-ts app`

---

### Task 2: 타입 + 씨앗·미션 데이터

**Files:**
- Create: `src/types/dispersal.ts`
- Create: `src/data/seedCards.ts`
- Create: `src/data/dispersalMissions.ts`
- Test: `src/data/seedCards.test.ts`

- [ ] **Step 1: 실패 테스트 — 씨앗 4장·모드 일치**

```ts
import { describe, it, expect } from 'vitest'
import { seedCards } from './seedCards'

describe('seedCards', () => {
  it('has four virtual seeds with expected modes', () => {
    expect(seedCards).toHaveLength(4)
    expect(seedCards.map((s) => s.mode).sort()).toEqual(
      ['animal', 'pod', 'water', 'wind'].sort(),
    )
  })
})
```

- [ ] **Step 2: Run test — expect FAIL (module missing)**

```bash
npx vitest run src/data/seedCards.test.ts
```

- [ ] **Step 3: Add types**

```ts
// src/types/dispersal.ts
export type DispersalMode = 'wind' | 'water' | 'animal' | 'pod'

export type Habitat = 'windPlain' | 'waterEdge' | 'animalTrail' | 'podGarden'

export type SeedCard = {
  id: string
  name: string
  mode: DispersalMode
  shapeClues: string[]
  habitat: Habitat
  description: string
}

export type DispersalCondition = {
  windStrength: 'none' | 'gentle' | 'strong'
  windDirection: 'left' | 'right' | 'upwind'
  waterFlow: 'none' | 'slow' | 'fast'
  animalPath: 'short' | 'medium' | 'long'
  podElasticity: 'low' | 'medium' | 'high'
  obstacleLevel: 'none' | 'some'
}

export type Distribution =
  | 'cluster'
  | 'directional'
  | 'wide'
  | 'pathway'
  | 'multiPoint'

export type DispersalResult = {
  seedId: string
  conditionKey: string
  meanDistanceUnits: number
  maxDistanceUnits: number
  distribution: Distribution
  landingZones: string[]
  explanation: string
}

export type DispersalMission =
  | {
      id: string
      title: string
      kind: 'dispersal'
      seedIds: string[]
      fixedConditions: Partial<DispersalCondition>
      variableKey: keyof DispersalCondition
      acceptedComparisons: string[]
      evidencePrompts: string[]
    }
  | {
      id: string
      title: string
      kind: 'strategy'
      seedIds: string[]
      fixedConditions: Partial<DispersalCondition>
      strategyGoal: string
      acceptedComparisons: string[]
      evidencePrompts: string[]
    }
```

- [ ] **Step 4: Implement `seedCards.ts` (4 cards: fluffy, waterPouch, hook, popPod — Korean names 솜털/물주머니/갈고리/톡꼬투리)**

- [ ] **Step 5: Implement `dispersalMissions.ts`**

- id `0` catalog can be a lightweight object used only by catalog page OR skip mission 0 in this array and hardcode catalog — **prefer** missions `1`–`5` here; catalog uses seedCards only.
- Mission `1`: kind dispersal, seed fluffy, `variableKey: 'windStrength'`, fixed windDirection `right`, others locked sensible defaults.
- Mission `2`: `variableKey: 'waterFlow'`, **`obstacleLevel: 'none'` fixed**.
- Mission `3`: `variableKey: 'animalPath'`.
- Mission `4`: `variableKey: 'podElasticity'`.
- Mission `5`: kind strategy, `strategyGoal: 'goal:reachDownstreamWetland'`, `acceptedComparisons: ['mode:water', 'zone:downstreamWetland']`, seedIds all four; fixedConditions locked for showFixedResult lookups.

- [ ] **Step 6: Re-run seed test — PASS**

- [ ] **Step 7 (optional commit)**

---

### Task 3: 결과 테이블 + dispersalEngine (TDD)

**Files:**
- Create: `src/data/dispersalResults.ts`
- Create: `src/lib/dispersalEngine.ts`
- Test: `src/lib/dispersalEngine.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { describe, it, expect } from 'vitest'
import {
  makeConditionKey,
  mergeCondition,
  assertSingleVariableChange,
  getDispersalResult,
  DUAL_VARIABLE_MESSAGE,
} from './dispersalEngine'
import { dispersalMissions } from '../data/dispersalMissions'
import type { DispersalCondition } from '../types/dispersal'

const base: DispersalCondition = {
  windStrength: 'gentle',
  windDirection: 'right',
  waterFlow: 'none',
  animalPath: 'short',
  podElasticity: 'low',
  obstacleLevel: 'none',
}

describe('dispersalEngine', () => {
  it('is deterministic for same inputs', () => {
    const mission = dispersalMissions.find((m) => m.id === '1')!
    const c = mergeCondition(mission.fixedConditions, {
      ...base,
      windStrength: 'strong',
    })
    const a = getDispersalResult(mission, 'fluffy', c)
    const b = getDispersalResult(mission, 'fluffy', c)
    expect(a).toEqual(b)
  })

  it('blocks changing a locked key with design dual-variable message', () => {
    const mission = dispersalMissions.find((m) => m.id === '1')!
    expect(DUAL_VARIABLE_MESSAGE).toBe(
      '무엇 때문에 달라졌는지 알기 어려워요',
    )
    expect(() =>
      assertSingleVariableChange(mission, base, {
        ...base,
        windStrength: 'strong',
        windDirection: 'left',
      }),
    ).toThrow(DUAL_VARIABLE_MESSAGE)
  })

  it('mission 2 only varies waterFlow', () => {
    const mission = dispersalMissions.find((m) => m.id === '2')!
    expect(mission.kind).toBe('dispersal')
    if (mission.kind === 'dispersal') {
      expect(mission.variableKey).toBe('waterFlow')
      expect(mission.fixedConditions.obstacleLevel).toBe('none')
    }
  })
})
```

**Canonical dual-change copy (design §5 wins over MVP §11.1):**  
`무엇 때문에 달라졌는지 알기 어려워요`  
Export as `DUAL_VARIABLE_MESSAGE` from `dispersalEngine.ts` and reuse in UI + `feedbackRules`.
- [ ] **Step 2: Run — FAIL**

```bash
npx vitest run src/lib/dispersalEngine.test.ts
```

- [ ] **Step 3: Implement engine**

```ts
// makeConditionKey(seedId, condition) → stable sorted key string
// mergeCondition(fixed, current) → fixed wins for locked keys
// assertSingleVariableChange(mission, prev, next) → only variableKey may differ among condition fields (for dispersal)
// getDispersalResult → lookup dispersalResults[mission.id] by conditionKey; throw if missing
```

- [ ] **Step 4: Populate `dispersalResults.ts`**

최소 커버리지 (landingZones는 위 canonical token만):
- M1: fluffy + gentle / strong (directional; strong may include `zone:offMap`)
- M2: waterPouch + slow / fast (fast includes `zone:downstreamWetland`)
- M3: hook + short / medium / long (long → `pathway` or `multiPoint` + `zone:animalTrail`)
- M4: popPod + low / medium / high (`zone:podGarden`, multiPoint when high)
- M5: each seedId × fixed strategy condition (water seed result must list `zone:downstreamWetland`)

한국어 `explanation`에 탄성 꼬투리 안전 용어 사용. `폭발` 금지.

- [ ] **Step 5: Tests PASS**

- [ ] **Step 6 (optional commit)**

---

### Task 4: distributionSummary + feedbackRules + strategyJudge + a11y labels

**Files:**
- Create: `src/lib/distributionSummary.ts`, `src/lib/accessibilityLabels.ts`, `src/lib/strategyJudge.ts`
- Create: `src/data/feedbackRules.ts`
- Test: `src/lib/distributionSummary.test.ts`, `src/lib/strategyJudge.test.ts`

- [ ] **Step 1: Tests for Korean distribution labels and “distance ≠ wide” helper text**

- [ ] **Step 2: `feedbackRules.ts`** — map situations → Korean strings. Dual-change **must** use `DUAL_VARIABLE_MESSAGE` (design). Other rows follow MVP §11.1 (shape mismatch, distance-only, explosion wording → 탄성 꼬투리, overgeneralization, good evidence).

- [ ] **Step 3: `strategyJudge.ts`**

```ts
export function judgeStrategyChoice(input: {
  goal: string // e.g. goal:reachDownstreamWetland
  selectedMode: DispersalMode
  result: DispersalResult
  acceptedComparisons: string[] // e.g. ['mode:water', 'zone:downstreamWetland']
}): { ok: boolean; feedback: string }
```

Treat `mode:${selectedMode}` and each `result.landingZones` token against `acceptedComparisons`. Require goal-relevant zone/mode tokens for `ok: true`.

- [ ] **Step 4: `accessibilityLabels.describeRun(seed, result)` → full Korean sentence**

- [ ] **Step 5: Tests PASS**

---

### Task 5: 라우터 셸 + 초원 CSS + 시작 화면

**Files:**
- Modify: `src/App.tsx`, `src/main.tsx`
- Create: `src/pages/HomePage.tsx`, `src/data/changelog.ts`
- Create: `src/styles/seed-dispersal-strategy-lab.css`
- Create: `src/components/UpdateLogButton.tsx`

- [ ] **Step 1: CSS variables (meadow)** — greens `#e8f5e9`, `#c8e6c9`, `#3d7a52`, `#1a3d28`; min touch 44px; `.gi-pulse` keyframes; `@media (prefers-reduced-motion: reduce)` → static outline + `.next-step-label`

- [ ] **Step 2: Router**

```tsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/catalog" element={<CatalogPage />} />
  <Route path="/mission/:id" element={<MissionPage />} />
  <Route path="/report" element={<ReportPage />} />
</Routes>
```

Stub Catalog/Mission/Report with “준비 중” until later tasks.

- [ ] **Step 3: HomePage** — title `씨앗 이동 전략실`, fixed concept sentence from spec, CTA to `/catalog`, UpdateLogButton modal with `changelog.ts` rows

- [ ] **Step 4: Manual check `npm run dev`** — home renders meadow tone, changelog opens/closes, keyboard focus visible

---

### Task 6: 도감 (미션 0)

**Files:**
- Create: `src/pages/CatalogPage.tsx`
- Create: `src/features/seed-dispersal-strategy-lab/SeedCard.tsx`
- Test: `src/features/seed-dispersal-strategy-lab/SeedCard.test.tsx`

- [ ] **Step 1: Test — mode name hidden until clues revealed**

- [ ] **Step 2: SeedCard** — shows shapeClues first; button `씨앗 단서 열기` with pulse until opened; then reveal mode; footnote `이 가상 카드에서는`

- [ ] **Step 3: CatalogPage** — four cards; after matching exercise (select mode per seed), enable link to `/mission/1`

- [ ] **Step 4: Tests PASS + manual keyboard tab through cards

---

### Task 7: useDispersalState + MissionPage 골격

**Files:**
- Create: `src/features/seed-dispersal-strategy-lab/useDispersalState.ts`
- Create: `src/pages/MissionPage.tsx`
- Test: `src/features/seed-dispersal-strategy-lab/useDispersalState.test.ts`

- [ ] **Step 1: State machine tests**

Dispersal steps: `observe → predict → condition → run → compare`  
Strategy steps: `readGoal → chooseSeedAndMode → showFixedResult → evidence → report`  
`pulseTarget` maps per design §6 / MVP §12.2 (strategy mapping: goal 확인 → 씨앗·방식 선택 → 결과 보기 → 근거 → 보고서).

- [ ] **Step 2: Implement hook** — load mission by id; init condition via `mergeCondition`; track `predictedMode`, `feedback`, `pulseTarget`; `setVariable`; `run()` calls engine; store `runs[]`; `reset()`

- [ ] **Step 3: MissionPage** — if unknown id → navigate home; branch on `mission.kind`

---

### Task 8: ConditionPanel + DispersalMap + ResultComparison

**Files:**
- Create: `src/features/seed-dispersal-strategy-lab/ConditionPanel.tsx`
- Create: `src/features/seed-dispersal-strategy-lab/DispersalMap.tsx`
- Create: `src/features/seed-dispersal-strategy-lab/ResultComparison.tsx`
- Test: `src/features/seed-dispersal-strategy-lab/ConditionPanel.test.tsx`

- [ ] **Step 1: ConditionPanel** — locked keys show 잠금 배지 (not inputs); only `variableKey` as buttons/segmented control (not free drag); attempting dual change shows feedbackRules message

- [ ] **Step 2: DispersalMap** — schematic zones (no real geo); animate path along distribution type; respect reduced-motion (instant final positions + text)

- [ ] **Step 3: ResultComparison** — table mean/max + distribution label + landingZones; side-by-side when `runs.length >= 2`; warn if student only talks distance (prompt)

- [ ] **Step 4: Wire into dispersal MissionPage steps with pulsed CTAs

---

### Task 9: 미션 1~4 end-to-end

**Files:**
- Modify: MissionPage + data if gaps in results
- Test: `src/lib/dispersalEngine.missions.test.ts` — each mission has ≥2 conditionKeys resolvable

- [ ] **Step 1: Fill any missing result rows so every UI-reachable condition resolves**

- [ ] **Step 2: Manual path mission 1→2→3→4** — next mission buttons; copy never uses `폭발`

- [ ] **Step 3: Vitest coverage for all mission result lookups PASS

---

### Task 10: 미션 5 strategy + StrategyReport + ReportPage

**Files:**
- Create: `StrategyReport.tsx`
- Modify: MissionPage strategy branch
- Create: `src/pages/ReportPage.tsx`

- [ ] **Step 1: Strategy UI** — show `strategyGoal`; pick seed + mode; showFixedResult via engine + fixedConditions; `judgeStrategyChoice` feedback

- [ ] **Step 2: Evidence sentence builders** (MVP §11.2 blanks as selects)

- [ ] **Step 3: ReportPage** — aggregate last run + sentences; optional short free-text note (not required to submit); **복사** via `navigator.clipboard.writeText`; no name/PII fields

- [ ] **Step 4: Link mission 5 → `/report`

---

### Task 11: 접근성·모바일·스모크

**Files:**
- Modify: CSS + components as needed
- Create: `src/styles/seed-dispersal-strategy-lab.css` pulse utilities final pass

- [ ] **Step 1: Ensure all primary buttons ≥44px, visible focus rings**

- [ ] **Step 2: Narrow viewport CSS** — stack map below conditions; sticky condition summary

- [ ] **Step 3: Color not sole cue** — icons/text for modes (바람/물/동물/꼬투리)

- [ ] **Step 4: Run full test suite**

```bash
npx vitest run
npm run build
```

Expected: all tests green; production build succeeds.

- [ ] **Step 5: Manual smoke checklist (spec §8)** — full flow, reset, changelog, keyboard-only, reduced-motion, refresh clears state

---

## Done criteria

- [ ] Spec in-scope MVP works offline in browser
- [ ] Design rules: waterFlow-only M2, strategy kind M5, meadow tone, gi-pulse + reduced-motion
- [ ] No file >500 lines
- [ ] Vitest covers engine determinism, lock, strategy judge, seed catalog reveal
- [ ] No commit/deploy unless user requests

---

## Execution handoff

After plan review approval, choose:

1. **Subagent-Driven (recommended)** — `superpowers:subagent-driven-development`
2. **Inline Execution** — `superpowers:executing-plans`
