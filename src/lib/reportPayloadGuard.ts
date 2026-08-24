import type { StrategyReportPayload } from '../features/seed-dispersal-strategy-lab/reportPayload'
import type {
  DispersalCondition,
  DispersalMode,
  DispersalResult,
  Distribution,
} from '../types/dispersal'

const MODES: readonly DispersalMode[] = ['wind', 'water', 'animal', 'pod']
const DISTRIBUTIONS: readonly Distribution[] = [
  'cluster',
  'directional',
  'wide',
  'pathway',
  'multiPoint',
]
const CONDITION_VALUES = {
  windStrength: ['none', 'gentle', 'strong'],
  windDirection: ['left', 'right', 'upwind'],
  waterFlow: ['none', 'slow', 'fast'],
  animalPath: ['short', 'medium', 'long'],
  podElasticity: ['low', 'medium', 'high'],
  obstacleLevel: ['none', 'some'],
} as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === 'string' && values.includes(value as T)
}

function isDispersalCondition(value: unknown): value is DispersalCondition {
  if (!isRecord(value)) return false
  return (
    isOneOf(value.windStrength, CONDITION_VALUES.windStrength) &&
    isOneOf(value.windDirection, CONDITION_VALUES.windDirection) &&
    isOneOf(value.waterFlow, CONDITION_VALUES.waterFlow) &&
    isOneOf(value.animalPath, CONDITION_VALUES.animalPath) &&
    isOneOf(value.podElasticity, CONDITION_VALUES.podElasticity) &&
    isOneOf(value.obstacleLevel, CONDITION_VALUES.obstacleLevel)
  )
}

function isDispersalResult(value: unknown): value is DispersalResult {
  if (!isRecord(value)) return false
  return (
    isNonEmptyString(value.seedId) &&
    isNonEmptyString(value.conditionKey) &&
    isNumber(value.meanDistanceUnits) &&
    isNumber(value.maxDistanceUnits) &&
    isOneOf(value.distribution, DISTRIBUTIONS) &&
    Array.isArray(value.landingZones) &&
    value.landingZones.every(isNonEmptyString) &&
    isNonEmptyString(value.explanation)
  )
}

export function isStrategyReportPayload(
  value: unknown,
): value is StrategyReportPayload {
  if (!isRecord(value)) return false
  return (
    isNonEmptyString(value.missionId) &&
    isNonEmptyString(value.missionTitle) &&
    isNonEmptyString(value.strategyGoal) &&
    isNonEmptyString(value.strategyGoalLabel) &&
    isNonEmptyString(value.seedId) &&
    isNonEmptyString(value.seedName) &&
    isOneOf(value.mode, MODES) &&
    isDispersalCondition(value.condition) &&
    isDispersalResult(value.result) &&
    value.result.seedId === value.seedId &&
    Array.isArray(value.sentences) &&
    value.sentences.length === 4 &&
    value.sentences.every(isNonEmptyString) &&
    typeof value.note === 'string'
  )
}
