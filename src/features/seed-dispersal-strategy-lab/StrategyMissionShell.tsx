import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

export const STRATEGY_GOAL_LABELS: Record<string, string> = {
  'goal:reachDownstreamWetland': '하류 습지에 도달',
  'goal:spreadMultiPoint': '여러 곳에 퍼짐',
  'goal:followAnimalTrail': '동물 길 주변에 퍼짐',
  'goal:farTravel': '멀리 이동',
}

const STRATEGY_STEP_LABELS: Record<string, string> = {
  readGoal: '목표 확인',
  chooseSeedAndMode: '씨앗·방식 선택',
  showFixedResult: '결과 보기',
  evidence: '근거',
  report: '보고서',
}

const MODE_OPTIONS: DispersalMode[] = ['wind', 'water', 'animal', 'pod']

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
    saveReportPayload(payload)
    navigate('/report')
  }

  return (
    <>
      <p className="lab-intro" role="status">
        단계: {STRATEGY_STEP_LABELS[step] ?? step}
      </p>
      <p>
        목표: <strong>{goalLabel}</strong>
        <span className="lab-token"> ({mission.strategyGoal})</span>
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
              onClick={persistAndGoReport}
              disabled={!evidenceReady}
            >
              전략 보고서 제출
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
            전략 보고서로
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
