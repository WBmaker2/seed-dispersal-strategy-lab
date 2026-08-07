import type { DispersalMode, DispersalResult } from '../types/dispersal'
import { feedbackRules } from '../data/feedbackRules'

export function judgeStrategyChoice(input: {
  goal: string
  selectedMode: DispersalMode
  result: DispersalResult
  acceptedComparisons: string[]
}): { ok: boolean; feedback: string } {
  const { selectedMode, result, acceptedComparisons } = input
  const modeToken = `mode:${selectedMode}`

  const ok = acceptedComparisons.every((token) => {
    if (token.startsWith('mode:')) {
      return token === modeToken
    }
    if (token.startsWith('zone:')) {
      return result.landingZones.includes(token)
    }
    return false
  })

  if (ok) {
    return { ok: true, feedback: feedbackRules.goodEvidence }
  }

  return {
    ok: false,
    feedback:
      '목표에 맞는 이동 방식과 도착 지점을 함께 확인해 보세요. 선택과 결과를 다시 비교해 볼까요?',
  }
}
