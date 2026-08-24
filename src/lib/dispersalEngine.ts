import type {
  DispersalCondition,
  DispersalMission,
  DispersalResult,
} from '../types/dispersal'
import { dispersalResults } from '../data/dispersalResults'
import { CONDITION_KEYS, makeConditionKey } from './conditionKey'

export const DUAL_VARIABLE_MESSAGE = '무엇 때문에 달라졌는지 알기 어려워요'

export function mergeCondition(
  fixed: Partial<DispersalCondition>,
  current: DispersalCondition,
): DispersalCondition {
  return { ...current, ...fixed }
}

export function assertSingleVariableChange(
  mission: DispersalMission,
  prev: DispersalCondition,
  next: DispersalCondition,
): void {
  if (mission.kind !== 'dispersal') return

  for (const key of CONDITION_KEYS) {
    if (prev[key] !== next[key] && key !== mission.variableKey) {
      throw new Error(DUAL_VARIABLE_MESSAGE)
    }
  }
}

export function getDispersalResult(
  mission: DispersalMission,
  seedId: string,
  condition: DispersalCondition,
): DispersalResult {
  const conditionKey = makeConditionKey(seedId, condition)
  const result = dispersalResults[mission.id]?.find(
    (item) => item.conditionKey === conditionKey,
  )
  if (!result) {
    throw new Error('검수된 조건 결과가 없습니다.')
  }
  return result
}
