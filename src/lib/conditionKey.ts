import type { DispersalCondition } from '../types/dispersal'

export const CONDITION_KEYS = [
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
  const parts = CONDITION_KEYS.map((key) => `${key}=${condition[key]}`)
  return [seedId, ...parts].join('|')
}
