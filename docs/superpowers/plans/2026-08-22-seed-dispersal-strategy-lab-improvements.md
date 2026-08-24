# Seed Dispersal Strategy Lab Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 학습자가 씨앗 이동 전략을 실제로 관찰·예측·조건 조작·비교·근거 작성까지 완료할 수 있도록 학습 정확성, 앱 안정성, 코드 구조, 검증 체계, 디자인과 접근성을 순서대로 개선합니다.

**Architecture:** 현재 React Router + feature-folder 구조를 유지하고, 학습 규칙과 표시용 라벨을 UI 컴포넌트에서 분리합니다. 미션 상태 훅은 단계 진입 조건과 비교 횟수를 책임지고, 문장 조립·저장 데이터 검증·경로 오류 처리는 각각 작은 순수 모듈로 분리합니다. 시각 개선은 기존 CSS 토큰과 컴포넌트를 확장하되 학생의 실제 학습 순서를 바꾸지 않습니다.

**Tech Stack:** React 19, TypeScript 5.8, React Router 7, Vite 6, Vitest, Testing Library, jsdom, GitHub Actions, Safari 우선 브라우저 스모크 확인.

**Spec:** `docs/superpowers/specs/2026-08-07-seed-dispersal-strategy-lab-design.md` 및 `2026-08-07-seed-dispersal-strategy-lab-mvp.md`의 승인된 학습 흐름·근거 문장·UI 요구사항을 구현합니다.

## Global Constraints

- 학생이 중요한 다음 단계 버튼을 누르기 전에는 다음 단계로 건너뛸 수 없도록 합니다.
- 중요한 현재 단계 CTA에는 `gi-pulse` 아우라를 적용하고, 비활성·보조 버튼에는 반복 펄스를 적용하지 않습니다.
- 미션 비교는 최소 2회 실행한 뒤에만 다음 미션으로 진행할 수 있습니다.
- 근거 보고서 제출은 모든 필수 빈칸을 학습자가 직접 선택한 뒤에만 활성화합니다.
- 모든 학생용 문구는 한국어로 유지하고 내부 토큰(`goal:...`, `zone:...`)을 화면에 노출하지 않습니다.
- 기존 `.bkit/` 미추적 파일은 읽거나 수정하지 않으며, 구현 범위 밖의 사용자 변경도 보존합니다.
- 한 소스 파일이 500줄 이상이 되지 않도록 새 책임은 별도 파일로 분리합니다.
- 서버·인증·실명 수집은 추가하지 않습니다. 보고서 저장은 현재처럼 브라우저 세션 범위로 제한합니다.
- 이번 작업에서는 커밋·푸시·배포를 실행하지 않습니다. 배포는 별도 승인 후 진행합니다.
- `prefers-reduced-motion` 사용자의 경우 펄스·전환 효과를 즉시 줄일 수 있어야 합니다.

## Current Baseline and Evidence

- 기준 커밋: `5c55613` (`fix: exclude worktrees from vitest so tests do not double-run`).
- 현재 구현은 테스트 10개 파일, 41개 테스트가 통과하며, 빌드도 통과합니다.
- 린트는 오류 0개이나 컴포넌트 파일에서 상수 export 관련 경고가 9개 있습니다.
- 미션 관찰 단계에는 실제 씨앗 단서가 렌더링되지 않습니다.
- 분산 미션은 1회 실행 직후 비교 화면의 다음 미션 링크를 노출합니다.
- 전략 보고서 문장 조립기는 기본값만으로 제출 가능하며, 승인된 네 번째 문장 프레임이 없습니다.
- 잘못된 주소는 빈 화면으로 끝나고, HTML 언어·제목·파비콘은 Vite 기본값입니다.
- 저장 payload의 런타임 검증과 클립보드 fallback이 없습니다.
- 조건 키·표시 라벨·지도 라벨이 컴포넌트와 데이터 모듈에 분산되어 있습니다.

## Acceptance Matrix

| 영역 | 완료 기준 | 검증 방법 |
| --- | --- | --- |
| 학습 흐름 | 관찰 단서 → 예측 → 조건 → 실행 → 2회 이상 비교 순서를 실제 UI에서 완료 | 훅 테스트 + 미션 브라우저 스모크 |
| 근거 작성 | 필수 선택을 모두 직접 완료해야 제출 가능하고, 네 문장 모두 실제 결과를 반영 | Evidence builder 단위/컴포넌트 테스트 |
| 안정성 | 잘못된 경로·손상된 저장값·클립보드 미지원에서도 빈 화면/예외 없이 복구 | 라우팅·payload 테스트 |
| 구조 | 라벨/조건 키 중복 제거, 린트 경고 감소, 공개 함수 타입 명시 | `npm run lint`, 타입 검사 |
| UI/접근성 | 진행 단계·현재 CTA·포커스·모바일 390px·감소 모션을 확인 | Testing Library + Safari 우선 스모크/스크린샷 |
| 기록/CI | 업데이트 내역·실행 로그·CI가 현재 구현 상태와 일치 | 문서 검토 + GitHub Actions 설정 정적 검토 |

---

### Task 1: Mission observation clues and learner-gated transition

**Files:**
- Create: `src/features/seed-dispersal-strategy-lab/SeedCluePanel.tsx`
- Create: `src/features/seed-dispersal-strategy-lab/SeedCluePanel.test.tsx`
- Modify: `src/pages/MissionPage.tsx: DispersalShell`
- Modify: `src/features/seed-dispersal-strategy-lab/useDispersalState.ts: openClues`
- Modify: `src/styles/seed-dispersal-mission.css`

**Interfaces:**
- `SeedCluePanel` consumes `seed: SeedCard` and `onContinue: () => void`.
- `SeedCluePanel` first exposes `씨앗 단서 보기`; after opening it renders every `seed.shapeClues` item and exposes `단서를 확인했어요`.
- `DispersalShell` passes the active mission seed and keeps `openClues` as the only transition into `predict`.

- [x] **Step 1: Add the failing component tests**

```tsx
it('keeps mission clues hidden until the learner opens them', async () => {
  const user = userEvent.setup()
  render(<SeedCluePanel seed={fluffy} onContinue={vi.fn()} />)
  expect(screen.queryByText(fluffy.shapeClues[0])).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '씨앗 단서 보기' }))
  expect(screen.getByText(fluffy.shapeClues[0])).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '단서를 확인했어요' })).toHaveClass('gi-pulse')
})
```

- [x] **Step 2: Run the focused test and confirm the new behavior is not implemented yet**

Run: `npm test -- --run src/features/seed-dispersal-strategy-lab/SeedCluePanel.test.tsx`

Expected: FAIL because `SeedCluePanel` does not exist.

- [x] **Step 3: Implement the clue panel and connect it to the observe step**

Render the panel only for `step === 'observe'`. Do not render raw internal data or the prediction controls before `onContinue` is called. Apply `gi-pulse` only to the action that advances the active step.

- [x] **Step 4: Run the focused tests and existing seed-card tests**

Run: `npm test -- --run src/features/seed-dispersal-strategy-lab/SeedCluePanel.test.tsx src/features/seed-dispersal-strategy-lab/SeedCard.test.tsx`

Expected: all focused tests PASS.

### Task 2: Require a two-run comparison before progression

**Files:**
- Modify: `src/features/seed-dispersal-strategy-lab/useDispersalState.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/useDispersalState.test.ts`
- Modify: `src/pages/MissionPage.tsx`
- Create: `src/pages/MissionPage.test.tsx`

**Interfaces:**
- Add a derived `comparisonReady: boolean` to the hook return value; it is `runs.length >= 2` for dispersal missions.
- `run()` appends a result while on `run` or `compare`; after the first run it remains on `compare` with progression locked.
- `nextMissionHref()` is used only after `comparisonReady` is true; the compare CTA is a disabled button before then.

- [x] **Step 1: Extend the hook tests with the one-run lock and two-run unlock cases**

```tsx
it('locks progression after one run and unlocks it after a second run', () => {
  const { result } = renderHook(() => useDispersalState('1'))
  act(() => {
    result.current.openClues()
    result.current.setPredictedMode('wind')
    result.current.nextStep()
    result.current.nextStep()
    result.current.run()
  })
  expect(result.current.runs).toHaveLength(1)
  expect(result.current.comparisonReady).toBe(false)
  act(() => {
    result.current.setVariable('windStrength', 'strong')
    result.current.run()
  })
  expect(result.current.runs).toHaveLength(2)
  expect(result.current.comparisonReady).toBe(true)
})
```

- [x] **Step 2: Run the hook test and confirm it fails against the current one-run behavior**

Run: `npm test -- --run src/features/seed-dispersal-strategy-lab/useDispersalState.test.ts`

Expected: FAIL at the new `comparisonReady` assertions or second-run behavior.

- [x] **Step 3: Implement the comparison gate and UI lock**

Show `실행 1번 더 해서 비교하기` while one run exists. Keep `다시 실행해 비교` available. Render the next-mission/report link only when `comparisonReady` is true, and give the active progression CTA the conditional `gi-pulse` class.

- [x] **Step 4: Add a route-level learner flow test**

Render `MissionPage` through `MemoryRouter` at `/mission/1`, complete the first run, assert that no `결과 비교하기` link exists, run again with a changed condition, and assert that the next-mission link exists.

- [x] **Step 5: Run the focused tests**

Run: `npm test -- --run src/features/seed-dispersal-strategy-lab/useDispersalState.test.ts src/pages/MissionPage.test.tsx`

Expected: all tests PASS.

### Task 3: Make evidence construction complete, explicit, and fact-bound

**Files:**
- Create: `src/lib/evidenceSentences.ts`
- Create: `src/lib/evidenceSentences.test.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/EvidenceSentenceBuilder.tsx`
- Modify: `src/features/seed-dispersal-strategy-lab/StrategyMissionShell.tsx`
- Modify: `src/features/seed-dispersal-strategy-lab/StrategyReport.test.tsx`
- Modify: `src/styles/seed-dispersal-mission.css`
- Modify: `2026-08-07-seed-dispersal-strategy-lab-mvp.md`

**Interfaces:**
- `EvidenceSelections` contains eight explicit fields: `shape`, `mode`, `condition`, `distance`, `distribution`, `seed`, `condition2`, and `comparison`.
- `buildEvidenceSentences(input)` returns `{ sentences: string[]; ready: boolean }`.
- `ready` is true only when all eight fields are non-empty; there are no preselected values that silently satisfy the requirement.
- The builder emits four sentences: shape/mode, condition/distance/distribution, seed/condition, and the distance-versus-distribution comparison sentence from the approved MVP specification.

- [x] **Step 1: Add red tests for empty selections, four sentences, and the previous false-positive case**

```ts
it('is not ready when only the shape is selected', () => {
  const draft = buildEvidenceSentences({
    shape: '갈고리가 달린', mode: '', condition: '', distance: '',
    distribution: '', seed: '', condition2: '', comparison: '',
  })
  expect(draft.ready).toBe(false)
  expect(draft.sentences).toHaveLength(0)
})

it('returns four sentences only after every selection is present', () => {
  const draft = buildEvidenceSentences({
    shape: '공기 주머니가 있는', mode: '물', condition: '물 흐름 빠름',
    distance: '8칸', distribution: '한 방향', seed: '물주머니',
    condition2: '물 흐름 빠름', comparison: '거리와 분포 모양은 서로 다를 수 있음',
  })
  expect(draft.ready).toBe(true)
  expect(draft.sentences).toHaveLength(4)
})
```

- [x] **Step 2: Run the focused library test and confirm the current default-driven builder fails it**

Run: `npm test -- --run src/lib/evidenceSentences.test.ts`

Expected: FAIL because the new module is not present.

- [x] **Step 3: Implement the pure sentence builder and reset all UI select values to empty**

Use the actual selected mission seed, result, and condition to build option lists. Keep the mode, condition, distance, distribution, and seed fields editable but empty initially. Do not allow a generic option such as `이` to count as a meaningful seed selection.

- [x] **Step 4: Connect the builder readiness to the report CTA and add validation feedback**

The report button remains disabled until `ready === true`; show a concise status explaining how many required selections remain. Preserve the sentence array in the report payload only after the four-sentence draft is ready.

- [x] **Step 5: Run evidence and report tests**

Run: `npm test -- --run src/lib/evidenceSentences.test.ts src/features/seed-dispersal-strategy-lab/StrategyReport.test.tsx`

Expected: all tests PASS, including a regression test proving shape-only selection cannot submit.

### Task 4: Remove internal tokens from UI and make strategy judgment use domain inputs

**Files:**
- Create: `src/data/displayLabels.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/StrategyMissionShell.tsx`
- Modify: `src/lib/strategyJudge.ts`
- Modify: `src/lib/strategyJudge.test.ts`
- Modify: `src/data/dispersalMissions.ts`
- Modify: `src/types/dispersal.ts`

**Interfaces:**
- `displayLabels.ts` exports `MODE_LABELS`, `MODE_MARKS`, `STRATEGY_GOAL_LABELS`, and `DISPERSAL_STEP_LABELS` as readonly maps.
- `judgeStrategyChoice` receives `goal`, `selectedSeedId`, `selectedMode`, `result`, and `acceptedComparisons`; it uses the goal rule and selected seed as named inputs instead of destructuring unused values.
- Strategy feedback remains learner-facing Korean and never exposes `goal:` or `zone:` tokens.

- [x] **Step 1: Add strategy judge regression tests**

Cover the accepted water-seed path, a wrong seed/mode combination, an off-map result, and the guarantee that feedback contains no internal token.

- [x] **Step 2: Extract display labels and update all imports**

Move constants out of `SeedCard`, `MissionPage`, `DispersalMap`, and `StrategyMissionShell`. Keep components focused on rendering and remove the fast-refresh export warnings caused by UI files exporting data constants.

- [x] **Step 3: Implement typed goal/seed evaluation and update mission data**

Represent the existing `goal:reachDownstreamWetland` rule with a typed display label and an explicit accepted target. Preserve the current educational answer: the water-pouch seed using water should reach the downstream wetland.

- [x] **Step 4: Run strategy and full unit tests**

Run: `npm test -- --run src/lib/strategyJudge.test.ts src/features/seed-dispersal-strategy-lab/StrategyReport.test.tsx`

Expected: all focused tests PASS before moving to the next task.

### Task 5: Add safe routing, HTML metadata, and recoverable report storage

**Files:**
- Create: `src/pages/NotFoundPage.tsx`
- Create: `src/pages/NotFoundPage.test.tsx`
- Create: `src/lib/reportPayloadGuard.ts`
- Create: `src/lib/reportPayloadGuard.test.ts`
- Create: `public/seed-dispersal-lab.svg`
- Modify: `src/App.tsx`
- Modify: `index.html`
- Modify: `src/features/seed-dispersal-strategy-lab/reportPayload.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/StrategyReport.tsx`
- Modify: `src/features/seed-dispersal-strategy-lab/StrategyReport.test.tsx`

**Interfaces:**
- Add a catch-all route rendering `NotFoundPage` with links to `/` and `/catalog`.
- `isStrategyReportPayload(value: unknown): value is StrategyReportPayload` validates required strings, condition fields, result numbers, landing zones, and four sentences.
- `saveReportPayload` catches `sessionStorage` quota/security failures and returns `boolean`; `loadReportPayload` returns `null` for malformed or unavailable storage.

- [x] **Step 1: Add route and payload guard tests**

Test `/unknown` renders a recovery page instead of a blank root and test that `null`, malformed JSON, wrong sentence length, and missing result fields are rejected.

- [x] **Step 2: Implement the catch-all route and Korean document metadata**

Set `lang="ko"`, a Korean title, description, viewport metadata, and the seed-lab favicon. Remove the Vite favicon reference and starter branding from the document shell.

- [x] **Step 3: Implement guarded session storage and clipboard fallback**

Use the type guard before returning stored data. For copy failure or unavailable `navigator.clipboard`, copy through a temporary textarea and report the result with `role="status"`.

- [x] **Step 4: Run routing and storage tests**

Run: `npm test -- --run src/pages/NotFoundPage.test.tsx src/lib/reportPayloadGuard.test.ts src/features/seed-dispersal-strategy-lab/StrategyReport.test.tsx`

Expected: all tests PASS and malformed storage never throws into the page.

### Task 6: Stabilize state transitions and remove duplicated condition-key logic

**Files:**
- Create: `src/lib/conditionKey.ts`
- Create: `src/lib/conditionKey.test.ts`
- Modify: `src/lib/dispersalEngine.ts`
- Modify: `src/data/dispersalResults.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/useDispersalState.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/useDispersalState.test.ts`
- Modify: `src/features/seed-dispersal-strategy-lab/ConditionPanel.tsx`
- Modify: `src/features/seed-dispersal-strategy-lab/ConditionSummary.tsx`

**Interfaces:**
- `conditionKey.ts` owns `CONDITION_KEYS`, `makeConditionKey(seedId, condition)`, and the stable ordering used by both result lookup and generated data.
- `useDispersalState` exposes `canAdvance` and `canRun` booleans so components do not duplicate step-precondition logic.
- `nextStep` ignores invalid transitions; `run` does not append a result until the state is on a runnable step with a selected seed and condition.

- [x] **Step 1: Add condition-key parity tests**

Assert that every key generated by `dispersalResults` matches the shared function and that changing one condition produces a different key.

- [x] **Step 2: Add invalid-transition tests**

Call `nextStep` before opening clues, call `run` before the run step, and verify that the step and runs remain unchanged. Keep the existing single-variable lock test.

- [x] **Step 3: Extract the shared module and add hook guards**

Move the private duplicate condition-key implementation to `conditionKey.ts`; import it from both engine and data. Export condition labels/options from a non-component data module where needed.

- [x] **Step 4: Run engine, hook, and condition tests**

Run: `npm test -- --run src/lib/conditionKey.test.ts src/lib/dispersalEngine.test.ts src/lib/dispersalEngine.missions.test.ts src/features/seed-dispersal-strategy-lab/useDispersalState.test.ts src/features/seed-dispersal-strategy-lab/ConditionPanel.test.tsx`

Expected: all focused tests PASS with no regression to the approved fixed-variable behavior.

### Task 7: Establish executable quality checks and synchronize project records

**Files:**
- Create: `.github/workflows/quality.yml`
- Create: `.nvmrc`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `vite.config.ts`
- Modify: `.gitignore`
- Create: `README.md`
- Modify: `2026-08-07-seed-dispersal-strategy-lab-mvp.md`
- Modify: `docs/superpowers/plans/2026-08-07-seed-dispersal-strategy-lab.md`

**Interfaces:**
- Add scripts `typecheck`, `test:coverage`, and `check` where the existing commands remain the source of truth.
- CI runs on pull requests and pushes with Node 22, `npm ci`, `npm run lint`, `npm test`, and `npm run build`.
- README documents local development, learner flow, current storage/privacy boundary, and the exact verification commands.

- [x] **Step 1: Add the local quality scripts and Node version pin**

Use `tsc -b --pretty false` for `typecheck`; keep `build` as the production compilation check. Add only the coverage dependency required by the selected Vitest version, then update the lockfile with `npm install --package-lock-only` if dependency metadata changes.

- [x] **Step 2: Add the GitHub Actions quality workflow**

Use `actions/checkout`, `actions/setup-node` with `node-version-file: .nvmrc` and npm cache, then run the same commands locally and in CI. Do not add deployment credentials or deploy steps.

- [x] **Step 3: Update the MVP plan, execution plan, README, and changelog together**

Change stale “구현 전/미구현” statements only after the implementation and verification gates pass. Add a dated entry to `src/data/changelog.ts` describing clue gating, two-run comparison, evidence validation, routing/storage, and UI/accessibility updates. Keep the existing update-history button as the learner-visible record.

- [x] **Step 4: Run the repository quality commands**

Run: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm audit --omit=dev --audit-level=high`.

Expected: typecheck/build/tests exit 0, lint has no errors, and the audit reports no high-severity production dependency vulnerability.

### Task 8: Apply the visual, accessibility, and responsive pass

**Files:**
- Create: `src/components/LabProgress.tsx`
- Create: `src/components/LabProgress.test.tsx`
- Create: `src/components/LabBrandMark.tsx`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/pages/CatalogPage.tsx`
- Modify: `src/pages/MissionPage.tsx`
- Modify: `src/styles/seed-dispersal-strategy-lab.css`
- Modify: `src/styles/seed-dispersal-mission.css`
- Modify: `src/features/seed-dispersal-strategy-lab/DispersalMap.tsx`
- Modify: `src/features/seed-dispersal-strategy-lab/SeedCard.tsx`
- Modify: `src/components/UpdateLogButton.tsx`

**Interfaces:**
- `LabProgress` consumes `currentStep`, `steps`, and an optional `completedSteps` set, and exposes the current step with `aria-current="step"`.
- `LabBrandMark` is decorative or labeled explicitly; it does not replace the page heading.
- Map regions use accessible labels without hiding meaningful child content behind a single `role="img"` container.

- [x] **Step 1: Add progress and brand component tests**

Assert current-step semantics, Korean labels, keyboard focusability, and that decorative artwork has `aria-hidden="true"` when no text alternative is needed.

- [x] **Step 2: Add progress/header structure to the main learner surfaces**

Use a consistent header hierarchy, make the current task visually obvious, and keep the update-history button reachable. Preserve the existing content-first layout rather than adding decorative card grids.

- [x] **Step 3: Refine CTA states, map semantics, and motion behavior**

Apply `gi-pulse` only to the actionable next step, add visible focus styles, use `aria-live` for feedback and result changes, and add a reduced-motion media rule for all new transitions. Correct the map’s accessible structure and table captions/headers.

- [x] **Step 4: Validate 390px and desktop layout behavior**

Run the learner flow at 390px wide and a desktop viewport. Confirm no horizontal overflow, no clipped CTA, readable evidence selects, and touch targets of at least 44px. Capture before/after screenshots for home, catalog, observe, compare, strategy evidence, and report.

- [x] **Step 5: Run UI-focused tests and lint**

Run: `npm test -- --run src/components/LabProgress.test.tsx src/pages/CatalogPage.test.tsx src/features/seed-dispersal-strategy-lab/SeedCard.test.tsx` and then `npm run lint`.

Expected: UI tests PASS and lint reports no errors or avoidable fast-refresh warnings.

### Task 9: Final integrated verification and plan review

**Files:**
- Modify: `docs/superpowers/plans/2026-08-22-seed-dispersal-strategy-lab-improvements.md`
- Modify: `src/data/changelog.ts` only if the final implementation date/summary needs a correction

- [x] **Step 1: Run the full verification suite**

Run:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm audit --omit=dev --audit-level=high
```

- [x] **Step 2: Run the real learner browser smoke path**

Use the local Vite server and Safari-first browser tooling to verify: home → catalog → all four card matches → mission 1 clues → prediction → condition → first run lock → second run unlock → mission 5 goal/seed/mode → four evidence selections → report → update history → unknown route recovery. Reset temporary viewport changes after capture.

- [x] **Step 3: Review the diff and worktree boundaries**

Use `git diff --stat`, `git diff --check`, and `git status --short --untracked-files=all`. Confirm only intended project files changed and all `.bkit/` files remain untouched. Check that no source file exceeds 500 lines.

- [x] **Step 4: Compare implementation against this plan**

Mark each completed task only after its stated verification passes. Record deliberate deviations, residual risks, and unverified deployment status. Do not claim deployment or publish status because this plan excludes commit, push, and deployment.

## Implementation Checkpoints

1. After Tasks 1–3: learner correctness gate — clues are visible, comparison requires two runs, and evidence cannot be submitted with defaults.
2. After Tasks 4–6: stability gate — no internal tokens in UI, invalid routes/storage recover safely, transitions and shared condition keys are guarded.
3. After Task 7: project gate — local and CI commands are reproducible and records describe the actual state.
4. After Task 8: visual gate — progress, CTA emphasis, accessibility, motion, and mobile layout are verified in the browser.
5. After Task 9: handoff gate — fresh verification evidence and plan-vs-implementation review are complete.

## Open Scope Boundaries

- Firebase, backend authentication, real learner accounts, and remote persistence are not part of this improvement cycle.
- Deployment to GitHub Pages, Vercel, Firebase Hosting, or another public host is not part of this plan.
- New image-generation or external design plugins are not required; the existing local frontend, product-design audit, browser, and verification skills cover the approved work.

## Execution Status (2026-08-22)

- Tasks 1–6 implemented: mission clues, two-run comparison, four-sentence evidence validation, typed strategy judgment, safe routing/storage, shared labels/condition keys, and guarded state transitions.
- Task 7 implemented: Node 22 pin, quality scripts, coverage adapter, CI workflow, README, stale status correction, and dated learner-facing changelog.
- Task 8 implemented: progress navigation, brand/hero visual anchor, conditional catalog pulse, map list semantics, reduced-motion-compatible UI, and 390px browser validation.
- Task 9 verified: `npm run check`, `npm run test:coverage`, full `npm audit --audit-level=high`, and `npm audit --omit=dev --audit-level=high` passed; local browser flow covered catalog → observe → compare → strategy evidence → report, four evidence sentences, 404 recovery, and 390px overflow/touch-target checks. The `nanoid` transitive vulnerability was patched to 3.3.18.
- Commit, push, and GitHub Pages deployment are handled by the 2026-08-24 release follow-up; the workflow run and public learner path must be verified before reporting the release complete.
