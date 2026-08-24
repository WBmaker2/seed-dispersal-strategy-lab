import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LabProgress } from '../../components/LabProgress'
import {
  STRATEGY_GOAL_LABELS,
  STRATEGY_STEP_LABELS,
} from '../../data/displayLabels'
import { seedCards } from '../../data/seedCards'
import { ConditionSummary } from './ConditionSummary'
import { DispersalMap } from './DispersalMap'
import { EvidenceSentenceBuilder } from './EvidenceSentenceBuilder'
import { ResultComparison } from './ResultComparison'
import { ModeOptionLabel } from './SeedCard'
import {
  saveReportPayload,
  type StrategyReportPayload,
} from './reportPayload'
import type { useDispersalState } from './useDispersalState'
import type { DispersalMode, DispersalMission } from '../../types/dispersal'

const MODE_OPTIONS: DispersalMode[] = ['wind', 'water', 'animal', 'pod']

const STRATEGY_PROGRESS_STEPS = [
  { id: 'readGoal', label: '목표 확인' },
  { id: 'chooseSeedAndMode', label: '씨앗·방식' },
  { id: 'showFixedResult', label: '결과' },
  { id: 'evidence', label: '근거' },
  { id: 'report', label: '보고서' },
] as const

function pulseClass(active: boolean): string {
  return active ? 'lab-button lab-button--cta gi-pulse' : 'lab-button lab-button--ghost'
}

type StrategyMissionShellProps = {
  mission: Extract<DispersalMission, { kind: 'strategy' }>
  state: ReturnType<typeof useDispersalState>
}

export function StrategyMissionShell({
  mission,
  state,
}: StrategyMissionShellProps) {
  const navigate = useNavigate()
  const {
    step,
    pulseTarget,
    selectedSeedId,
    predictedMode,
    condition,
    runs,
    feedback,
    setSelectedSeedId,
    setPredictedMode,
    nextStep,
    run,
    reset,
  } = state

  const [sentences, setSentences] = useState<string[]>([])
  const [evidenceReady, setEvidenceReady] = useState(false)
  const [storageFeedback, setStorageFeedback] = useState<string | null>(null)

  const goalLabel =
    STRATEGY_GOAL_LABELS[mission.strategyGoal] ?? mission.strategyGoal

  const missionSeeds = seedCards.filter((s) => mission.seedIds.includes(s.id))
  const latestRun = runs[runs.length - 1] ?? null
  const activeSeed = seedCards.find((s) => s.id === selectedSeedId) ?? null

  const onEvidenceChange = useCallback((next: string[], ready: boolean) => {
    setSentences(next)
    setEvidenceReady(ready)
  }, [])

  function buildPayload(): StrategyReportPayload | null {
    if (!activeSeed || !predictedMode || !latestRun) return null
    return {
      missionId: mission.id,
      missionTitle: mission.title,
      strategyGoal: mission.strategyGoal,
      strategyGoalLabel: goalLabel,
      seedId: activeSeed.id,
      seedName: activeSeed.name,
      mode: predictedMode,
      condition,
      result: latestRun,
      sentences,
      note: '',
    }
  }

  function persistAndGoReport() {
    const payload = buildPayload()
    if (!payload || !evidenceReady) return
    const saved = saveReportPayload(payload)
    if (!saved) {
      setStorageFeedback(
        '이 기기에서 보고서를 잠시 저장할 수 없어요. 문장을 복사해 두거나 저장 공간을 확인해 주세요.',
      )
      return
    }
    setStorageFeedback(null)
    navigate('/report')
  }

  return (
    <>
      <LabProgress steps={STRATEGY_PROGRESS_STEPS} currentStep={step} />
      <p className="lab-intro" role="status">
        단계: {STRATEGY_STEP_LABELS[step] ?? step}
      </p>
      <p>
        목표: <strong>{goalLabel}</strong>
      </p>

      {step === 'readGoal' ? (
        <button
          type="button"
          className={pulseClass(pulseTarget === 'goal')}
          onClick={nextStep}
        >
          목표 확인했어요
          {pulseTarget === 'goal' ? (
            <span className="next-step-label" aria-hidden="true">
              다음 단계
            </span>
          ) : null}
        </button>
      ) : null}

      {step === 'chooseSeedAndMode' ? (
        <div className="lab-actions">
          <fieldset>
            <legend>씨앗 고르기</legend>
            {missionSeeds.map((seed) => (
              <button
                key={seed.id}
                type="button"
                className={
                  selectedSeedId === seed.id
                    ? 'lab-button'
                    : 'lab-button lab-button--ghost'
                }
                aria-pressed={selectedSeedId === seed.id}
                onClick={() => setSelectedSeedId(seed.id)}
              >
                {seed.name}
              </button>
            ))}
          </fieldset>
          <fieldset>
            <legend>이동 방식 고르기</legend>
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
            className={pulseClass(pulseTarget === 'choose')}
            onClick={run}
            disabled={!selectedSeedId || !predictedMode}
          >
            고정 결과 보기
            {pulseTarget === 'choose' ? (
              <span className="next-step-label" aria-hidden="true">
                다음 단계
              </span>
            ) : null}
          </button>
        </div>
      ) : null}

      {step === 'showFixedResult' ? (
        <div className="lab-mission__stack">
          <div className="lab-mission__workspace">
            <ConditionSummary condition={condition} />
            <DispersalMap
              result={latestRun}
              habitatHint={activeSeed?.habitat ?? null}
            />
          </div>
          <ResultComparison runs={runs} />
          {latestRun ? (
            <p role="status">
              {latestRun.explanation} (평균 {latestRun.meanDistanceUnits}칸)
            </p>
          ) : null}
          <div className="lab-actions">
            <button
              type="button"
              className={pulseClass(pulseTarget === 'result')}
              onClick={nextStep}
            >
              근거 적기로
              {pulseTarget === 'result' ? (
                <span className="next-step-label" aria-hidden="true">
                  다음 단계
                </span>
              ) : null}
            </button>
          </div>
        </div>
      ) : null}

      {step === 'evidence' && activeSeed && predictedMode && latestRun ? (
        <div className="lab-mission__stack">
          <ul className="lab-evidence-prompts">
            {mission.evidencePrompts.map((prompt) => (
              <li key={prompt}>{prompt}</li>
            ))}
          </ul>
          <EvidenceSentenceBuilder
            seed={activeSeed}
            mode={predictedMode}
            condition={condition}
            result={latestRun}
            onChange={onEvidenceChange}
          />
          <div className="lab-actions">
            <button
              type="button"
              className={pulseClass(
                evidenceReady && pulseTarget === 'evidence',
              )}
              onClick={nextStep}
              disabled={!evidenceReady}
            >
              근거 작성 완료
              {evidenceReady && pulseTarget === 'evidence' ? (
                <span className="next-step-label" aria-hidden="true">
                  다음 단계
                </span>
              ) : null}
            </button>
          </div>
        </div>
      ) : null}

      {step === 'report' ? (
        <div className="lab-actions">
          <button
            type="button"
            className={pulseClass(pulseTarget === 'report')}
            onClick={persistAndGoReport}
            disabled={!evidenceReady}
          >
            전략 보고서 제출
            {pulseTarget === 'report' ? (
              <span className="next-step-label" aria-hidden="true">
                다음 단계
              </span>
            ) : null}
          </button>
        </div>
      ) : null}

      {feedback ? (
        <p className="lab-feedback" role="status">
          {feedback}
        </p>
      ) : null}

      {storageFeedback ? (
        <p className="lab-feedback" role="status">
          {storageFeedback}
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
