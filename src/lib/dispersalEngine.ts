import type {
  DispersalCondition,
  DispersalMission,
  DispersalResult,
} from '../types/dispersal'
import { dispersalResults } from '../data/dispersalResults'

export const DUAL_VARIABLE_MESSAGE = '무엇 때문에 달라졌는지 알기 어려워요'

const CONDITION_KEYS = [
  'animalPath',
  'obstacleLevel',
  'podElasticity',
  'waterFlow',
  'windDirection',
  'windStrength',
] as const satisfies ReadonlyArray<keyof DispersalCondition>

export function makeConditionKey(
  seedId: string,
  condition: DispersalCondition,
): string {
  const parts = [...CONDITION_KEYS]
    .sort()
    .map((key) => `${key}=${condition[key]}`)
  return [seedId, ...parts].join('|')
}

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
