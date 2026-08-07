import type {
  DispersalCondition,
  DispersalMode,
  DispersalResult,
} from '../../types/dispersal'
import {
  CONDITION_KEY_LABELS,
  CONDITION_VALUE_LABELS,
} from './ConditionPanel'
import { ZONE_LABELS } from './DispersalMap'
import { MODE_LABELS } from './SeedCard'
import { distributionLabel } from '../../lib/distributionSummary'

export const REPORT_STORAGE_KEY = 'seed-dispersal-report'

export type StrategyReportPayload = {
  missionId: string
  missionTitle: string
  strategyGoal: string
  strategyGoalLabel: string
  seedId: string
  seedName: string
  mode: DispersalMode
  condition: DispersalCondition
  result: DispersalResult
  sentences: string[]
  note: string
}

const CONDITION_ORDER: (keyof DispersalCondition)[] = [
  'windStrength',
  'windDirection',
  'waterFlow',
  'animalPath',
  'podElasticity',
  'obstacleLevel',
]

function formatConditionValue<K extends keyof DispersalCondition>(
  key: K,
  value: DispersalCondition[K],
): string {
  return CONDITION_VALUE_LABELS[key][value]
}

export function formatConditionSummary(condition: DispersalCondition): string {
  return CONDITION_ORDER.map((key) => {
    const label = CONDITION_KEY_LABELS[key]
    const value = formatConditionValue(key, condition[key])
    return `${label} ${value}`
  }).join(' · ')
}

export function formatZones(zones: string[]): string {
  return zones.map((z) => ZONE_LABELS[z] ?? z).join(', ')
}

export function formatReportText(payload: StrategyReportPayload): string {
  const lines = [
    '씨앗 이동 전략 보고서',
    '',
    `미션: ${payload.missionId}. ${payload.missionTitle}`,
    `목표: ${payload.strategyGoalLabel}`,
    `씨앗: ${payload.seedName}`,
    `이동 방식: ${MODE_LABELS[payload.mode]}`,
    `조건: ${formatConditionSummary(payload.condition)}`,
    `평균 거리: ${payload.result.meanDistanceUnits}칸`,
    `최대 거리: ${payload.result.maxDistanceUnits}칸`,
    `분포: ${distributionLabel(payload.result.distribution)}`,
    `도착 지대: ${formatZones(payload.result.landingZones)}`,
    '',
    '근거 문장:',
    ...payload.sentences.map((s) => `- ${s}`),
  ]
  if (payload.note.trim()) {
    lines.push('', `메모: ${payload.note.trim()}`)
  }
  return lines.join('\n')
}

export function saveReportPayload(payload: StrategyReportPayload): void {
  sessionStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(payload))
}

export function loadReportPayload(): StrategyReportPayload | null {
  try {
    const raw = sessionStorage.getItem(REPORT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StrategyReportPayload
    if (!parsed?.seedId || !parsed?.result || !Array.isArray(parsed.sentences)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}
