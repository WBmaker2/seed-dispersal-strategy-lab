import type { DispersalResult } from '../types/dispersal'
import { distributionLabel } from './distributionSummary'

export function describeRun(
  seedName: string,
  modeLabel: string,
  result: DispersalResult,
): string {
  return `${seedName}, ${modeLabel}, 평균 거리 ${result.meanDistanceUnits}칸, ${distributionLabel(result.distribution)} 분포`
}
