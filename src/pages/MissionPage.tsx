import { Link, useParams } from 'react-router-dom'
import { LabBrandMark } from '../components/LabBrandMark'
import { LabProgress } from '../components/LabProgress'
import { DISPERSAL_STEP_LABELS } from '../data/displayLabels'
import { seedCards } from '../data/seedCards'
import { ConditionPanel } from '../features/seed-dispersal-strategy-lab/ConditionPanel'
import { ConditionSummary } from '../features/seed-dispersal-strategy-lab/ConditionSummary'
import { DispersalMap } from '../features/seed-dispersal-strategy-lab/DispersalMap'
import { ResultComparison } from '../features/seed-dispersal-strategy-lab/ResultComparison'
import { ModeOptionLabel } from '../features/seed-dispersal-strategy-lab/SeedCard'
import { SeedCluePanel } from '../features/seed-dispersal-strategy-lab/SeedCluePanel'
import { StrategyMissionShell } from '../features/seed-dispersal-strategy-lab/StrategyMissionShell'
import { useDispersalState } from '../features/seed-dispersal-strategy-lab/useDispersalState'
import { nextMissionHref } from '../lib/missionNavigation'
import type { DispersalMode, DispersalMission } from '../types/dispersal'

const MODE_OPTIONS: DispersalMode[] = ['wind', 'water', 'animal', 'pod']

const DISPERSAL_PROGRESS_STEPS = [
  { id: 'observe', label: '관찰' },
  { id: 'predict', label: '예측' },
  { id: 'condition', label: '조건' },
  { id: 'run', label: '실행' },
  { id: 'compare', label: '비교' },
] as const

function pulseClass(active: boolean): string {
  return active ? 'lab-button lab-button--cta gi-pulse' : 'lab-button lab-button--ghost'
}

function NextMissionLink({
  missionId,
  pulse = false,
}: {
  missionId: string
  pulse?: boolean
}) {
  const href = nextMissionHref(missionId)
  const nextId = Number(missionId) + 1
  const className = pulseClass(pulse)
  const nextStepLabel = pulse ? (
    <span className="next-step-label" aria-hidden="true">
      다음 단계
    </span>
  ) : null

  if (href === '/report') {
    return (
      <Link to="/report" className={className}>
        전략 보고서로
        {nextStepLabel}
      </Link>
    )
  }
  return (
    <Link to={href} className={className}>
      {`미션 ${nextId}으로`}
      {nextStepLabel}
    </Link>
  )
}

function DispersalShell({
  mission,
  state,
}: {
  mission: Extract<DispersalMission, { kind: 'dispersal' }>
  state: ReturnType<typeof useDispersalState>
}) {
  const {
    step,
    pulseTarget,
    condition,
    predictedMode,
    selectedSeedId,
    runs,
    comparisonReady,
    feedback,
    openClues,
    setPredictedMode,
    setVariable,
    nextStep,
    run,
    reset,
  } = state

  const latestRun = runs[runs.length - 1] ?? null
  const activeSeed = seedCards.find(
    (s) => s.id === (selectedSeedId ?? mission.seedIds[0]),
  )
  const habitatHint = activeSeed?.habitat ?? null

  return (
    <>
      <LabProgress steps={DISPERSAL_PROGRESS_STEPS} currentStep={step} />
      <p className="lab-intro" role="status">
        단계: {DISPERSAL_STEP_LABELS[step] ?? step}
      </p>

      {step === 'observe' ? (
        activeSeed ? (
          <SeedCluePanel seed={activeSeed} onContinue={openClues} />
        ) : null
      ) : null}

      {step === 'predict' ? (
        <div className="lab-actions">
          <fieldset>
            <legend>이동 방식 예측</legend>
            {MODE_OPTIONS.map((mode) => (
              <button
                key={mode}
                type="button"
                data-mode={mode}
                className={
                  predictedMode === mode
                    ? 'lab-button'
                    : 'lab-button lab-button--ghost'
                }
                aria-pressed={predictedMode === mode}
                onClick={() => setPredictedMode(mode)}
              >
                <ModeOptionLabel mode={mode} />
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className={pulseClass(Boolean(predictedMode))}
            onClick={nextStep}
            disabled={!predictedMode}
          >
            조건 정하기로
            {predictedMode ? (
              <span className="next-step-label" aria-hidden="true">
                다음 단계
              </span>
            ) : null}
          </button>
        </div>
      ) : null}

      {step === 'condition' ? (
        <div className="lab-mission__stack">
          <ConditionPanel
            mission={mission}
            condition={condition}
            onChangeVariable={setVariable}
            feedback={feedback}
          />
          <div className="lab-actions">
            <button
              type="button"
              className={pulseClass(pulseTarget === 'condition')}
              onClick={nextStep}
            >
              이동 조건 정하기
              {pulseTarget === 'condition' ? (
                <span className="next-step-label" aria-hidden="true">
                  다음 단계
                </span>
              ) : null}
            </button>
          </div>
        </div>
      ) : null}

      {step === 'run' ? (
        <div className="lab-mission__stack">
          <div className="lab-mission__workspace">
            <ConditionSummary condition={condition} />
            <DispersalMap result={latestRun} habitatHint={habitatHint} />
          </div>
          <div className="lab-actions">
            <button
              type="button"
              className={pulseClass(pulseTarget === 'run')}
              onClick={run}
            >
              씨앗 이동 실행
              {pulseTarget === 'run' ? (
                <span className="next-step-label" aria-hidden="true">
                  다음 단계
                </span>
              ) : null}
            </button>
          </div>
        </div>
      ) : null}

      {step === 'compare' ? (
        <div className="lab-mission__stack">
          <ConditionPanel
            mission={mission}
            condition={condition}
            onChangeVariable={setVariable}
            feedback={feedback}
          />
          <div className="lab-mission__workspace">
            <ConditionSummary condition={condition} />
            <DispersalMap result={latestRun} habitatHint={habitatHint} />
          </div>
          <ResultComparison runs={runs} />
          <div className="lab-actions">
            <button
              type="button"
              className={pulseClass(!comparisonReady)}
              onClick={run}
            >
              다시 실행해 비교
              {!comparisonReady ? (
                <span className="next-step-label" aria-hidden="true">
                  1번 더 필요
                </span>
              ) : null}
            </button>
            {comparisonReady ? (
              <NextMissionLink
                missionId={mission.id}
                pulse={pulseTarget === 'compare'}
              />
            ) : (
              <p className="lab-feedback" role="status">
                조건을 바꿔 한 번 더 실행하면 두 결과를 비교할 수 있어요.
              </p>
            )}
          </div>
        </div>
      ) : null}

      {feedback && step !== 'condition' ? (
        <p className="lab-feedback" role="status">
          {feedback}
        </p>
      ) : null}

      <div className="lab-actions">
        <button type="button" className="lab-button lab-button--ghost" onClick={reset}>
          초기화
        </button>
        <Link to="/catalog" className="lab-button lab-button--ghost">
          도감으로
        </Link>
      </div>
    </>
  )
}

export function MissionPage() {
  const { id } = useParams()
  const missionId = id ?? ''
  const state = useDispersalState(missionId)
  const { mission } = state

  if (!mission) {
    return (
      <main className="lab-shell lab-not-found">
        <LabBrandMark />
        <h1 className="lab-title">미션을 찾을 수 없어요</h1>
        <p>주소의 미션 번호가 올바른지 확인해 주세요.</p>
        <div className="lab-actions">
          <Link to="/" className="lab-button lab-button--cta gi-pulse">
            시작 화면으로
          </Link>
          <Link to="/catalog" className="lab-button lab-button--ghost">
            씨앗 도감으로
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="lab-shell lab-mission">
      <LabBrandMark />
      <h1 className="lab-title">
        미션 {mission.id}. {mission.title}
      </h1>
      {mission.kind === 'dispersal' ? (
        <DispersalShell mission={mission} state={state} />
      ) : (
        <StrategyMissionShell mission={mission} state={state} />
      )}
    </main>
  )
}
