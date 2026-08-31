import { useCallback, useEffect, useMemo, useState } from 'react'
import { dispersalMissions } from '../../data/dispersalMissions'
import {
  assertSingleVariableChange,
  DUAL_VARIABLE_MESSAGE,
  getDispersalResult,
  mergeCondition,
} from '../../lib/dispersalEngine'
import { judgeStrategyChoice } from '../../lib/strategyJudge'
import type {
  DispersalCondition,
  DispersalMission,
  DispersalMode,
  DispersalResult,
} from '../../types/dispersal'

export type DispersalStep =
  | 'observe'
  | 'predict'
  | 'condition'
  | 'run'
  | 'compare'

export type StrategyStep =
  | 'readGoal'
  | 'chooseSeedAndMode'
  | 'showFixedResult'
  | 'evidence'
  | 'report'

export type MissionStep = DispersalStep | StrategyStep

export type PulseTarget =
  | 'clues'
  | 'condition'
  | 'run'
  | 'compare'
  | 'report'
  | 'goal'
  | 'choose'
  | 'result'
  | 'evidence'

export const DEFAULT_CONDITION: DispersalCondition = {
  windStrength: 'gentle',
  windDirection: 'right',
  waterFlow: 'slow',
  animalPath: 'short',
  podElasticity: 'low',
  obstacleLevel: 'none',
}

const DISPERSAL_STEPS: DispersalStep[] = [
  'observe',
  'predict',
  'condition',
  'run',
  'compare',
]

const STRATEGY_STEPS: StrategyStep[] = [
  'readGoal',
  'chooseSeedAndMode',
  'showFixedResult',
  'evidence',
  'report',
]

function pulseForStep(step: MissionStep, kind: DispersalMission['kind']): PulseTarget {
  if (kind === 'strategy') {
    const map: Record<StrategyStep, PulseTarget> = {
      readGoal: 'goal',
      chooseSeedAndMode: 'choose',
      showFixedResult: 'result',
      evidence: 'evidence',
      report: 'report',
    }
    return map[step as StrategyStep]
  }
  const map: Record<DispersalStep, PulseTarget> = {
    observe: 'clues',
    predict: 'clues',
    condition: 'condition',
    run: 'run',
    compare: 'compare',
  }
  return map[step as DispersalStep]
}

function initialStep(kind: DispersalMission['kind']): MissionStep {
  return kind === 'strategy' ? 'readGoal' : 'observe'
}

function buildInitialCondition(mission: DispersalMission): DispersalCondition {
  return mergeCondition(mission.fixedConditions, DEFAULT_CONDITION)
}

type HookState = {
  step: MissionStep
  selectedSeedId: string | null
  predictedMode: DispersalMode | null
  condition: DispersalCondition
  runs: DispersalResult[]
  feedback: string | null
  pulseTarget: PulseTarget
}

function createInitialState(mission: DispersalMission | null): HookState {
  if (!mission) {
    return {
      step: 'observe',
      selectedSeedId: null,
      predictedMode: null,
      condition: { ...DEFAULT_CONDITION },
      runs: [],
      feedback: null,
      pulseTarget: 'clues',
    }
  }
  const step = initialStep(mission.kind)
  return {
    step,
    selectedSeedId: mission.seedIds[0] ?? null,
    predictedMode: null,
    condition: buildInitialCondition(mission),
    runs: [],
    feedback: null,
    pulseTarget: pulseForStep(step, mission.kind),
  }
}

export function useDispersalState(missionId: string) {
  const mission = useMemo(
    () => dispersalMissions.find((m) => m.id === missionId) ?? null,
    [missionId],
  )

  const [state, setState] = useState<HookState>(() => createInitialState(mission))

  useEffect(() => {
    setState(createInitialState(mission))
  }, [mission])

  const openClues = useCallback(() => {
    setState((prev) => {
      if (!mission || mission.kind !== 'dispersal' || prev.step !== 'observe') {
        return prev
      }
      const step: DispersalStep = 'predict'
      return {
        ...prev,
        step,
        pulseTarget: pulseForStep(step, 'dispersal'),
      }
    })
  }, [mission])

  const setPredictedMode = useCallback((mode: DispersalMode) => {
    setState((prev) => ({ ...prev, predictedMode: mode, feedback: null }))
  }, [])

  const setSelectedSeedId = useCallback((seedId: string) => {
    setState((prev) => ({ ...prev, selectedSeedId: seedId, feedback: null }))
  }, [])

  const setVariable = useCallback(
    <K extends keyof DispersalCondition>(key: K, value: DispersalCondition[K]) => {
      setState((prev) => {
        if (!mission) return prev
        const next = { ...prev.condition, [key]: value }
        try {
          assertSingleVariableChange(mission, prev.condition, next)
          return {
            ...prev,
            condition: mergeCondition(mission.fixedConditions, next),
            feedback: null,
          }
        } catch {
          return { ...prev, feedback: DUAL_VARIABLE_MESSAGE }
        }
      })
    },
    [mission],
  )

  const run = useCallback(() => {
    setState((prev) => {
      if (!mission || !prev.selectedSeedId) return prev
      if (
        (mission.kind === 'dispersal' &&
          prev.step !== 'run' &&
          prev.step !== 'compare') ||
        (mission.kind === 'strategy' && prev.step !== 'chooseSeedAndMode')
      ) {
        return prev
      }
      try {
        const result = getDispersalResult(
          mission,
          prev.selectedSeedId,
          prev.condition,
        )
        const runs = [...prev.runs, result]
        if (mission.kind === 'dispersal') {
          const step: DispersalStep = 'compare'
          return {
            ...prev,
            runs,
            step,
            pulseTarget: pulseForStep(step, 'dispersal'),
            feedback: null,
          }
        }
        const step: StrategyStep = 'showFixedResult'
        let feedback: string | null = null
        if (mission.kind === 'strategy' && prev.predictedMode) {
          feedback = judgeStrategyChoice({
            goal: mission.strategyGoal,
            selectedSeedId: prev.selectedSeedId,
            selectedMode: prev.predictedMode,
            result,
            acceptedComparisons: mission.acceptedComparisons,
          }).feedback
        }
        return {
          ...prev,
          runs,
          step,
          pulseTarget: pulseForStep(step, 'strategy'),
          feedback,
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : '결과를 불러오지 못했어요.'
        return { ...prev, feedback: message }
      }
    })
  }, [mission])

  const nextStep = useCallback(() => {
    setState((prev) => {
      if (!mission) return prev
      const sequence =
        mission.kind === 'strategy' ? STRATEGY_STEPS : DISPERSAL_STEPS
      const index = sequence.indexOf(prev.step as never)
      if (index < 0 || index >= sequence.length - 1) return prev
      if (
        mission.kind === 'dispersal' &&
        ((prev.step === 'observe') ||
          (prev.step === 'predict' && !prev.predictedMode) ||
          (prev.step === 'compare' && prev.runs.length < 2))
      ) {
        return prev
      }
      const step = sequence[index + 1] as MissionStep
      return {
        ...prev,
        step,
        feedback: null,
        pulseTarget: pulseForStep(step, mission.kind),
      }
    })
  }, [mission])

  const reset = useCallback(() => {
    setState(createInitialState(mission))
  }, [mission])

  return {
    mission,
    step: state.step,
    selectedSeedId: state.selectedSeedId,
    predictedMode: state.predictedMode,
    condition: state.condition,
    runs: state.runs,
    comparisonReady: mission?.kind === 'dispersal' && state.runs.length >= 2,
    feedback: state.feedback,
    pulseTarget: state.pulseTarget,
    openClues,
    setPredictedMode,
    setSelectedSeedId,
    setVariable,
    run,
    nextStep,
    reset,
  }
}
