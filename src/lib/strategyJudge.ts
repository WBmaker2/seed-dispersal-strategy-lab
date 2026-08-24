import type { DispersalMode, DispersalResult } from '../types/dispersal'
import { feedbackRules } from '../data/feedbackRules'

const STRATEGY_GOAL_RULES: Record<
  string,
  { mode: DispersalMode; landingZone: string }
> = {
  'goal:reachDownstreamWetland': {
    mode: 'water',
    landingZone: 'zone:downstreamWetland',
  },
}

export function judgeStrategyChoice(input: {
  goal: string
  selectedSeedId: string
  selectedMode: DispersalMode
  result: DispersalResult
  acceptedComparisons: string[]
}): { ok: boolean; feedback: string } {
  const {
    goal,
    selectedSeedId,
    selectedMode,
    result,
    acceptedComparisons,
  } = input
  const modeToken = `mode:${selectedMode}`
  const goalRule = STRATEGY_GOAL_RULES[goal]

  const accepted = acceptedComparisons.every((token) => {
    if (token.startsWith('mode:')) {
      return token === modeToken
    }
    if (token.startsWith('zone:')) {
      return result.landingZones.includes(token)
    }
    return false
  })
  const matchesGoal =
    !goalRule ||
    (selectedMode === goalRule.mode &&
      result.landingZones.includes(goalRule.landingZone))
  const matchesSelectedSeed = result.seedId === selectedSeedId
  const ok = accepted && matchesGoal && matchesSelectedSeed

  if (ok) {
    return { ok: true, feedback: feedbackRules.goodEvidence }
  }

  return {
    ok: false,
    feedback:
      '목표에 맞는 이동 방식과 도착 지점을 함께 확인해 보세요. 선택과 결과를 다시 비교해 볼까요?',
  }
}
