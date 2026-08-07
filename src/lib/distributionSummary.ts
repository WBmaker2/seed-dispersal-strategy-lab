import type { DispersalResult, Distribution } from '../types/dispersal'

export const DISTRIBUTION_LABELS: Record<Distribution, string> = {
  cluster: '한곳에 모임',
  directional: '한 방향',
  wide: '넓게 흩어짐',
  pathway: '경로 주변',
  multiPoint: '여러 지점',
}

/** Clustered runs with relatively long reach can look "far" without being wide. */
export const CLUSTER_DISTANCE_REMINDER_THRESHOLD = 4

export function distributionLabel(distribution: Distribution): string {
  return DISTRIBUTION_LABELS[distribution]
}

/** Reminds learners that long distance alone does not mean wide spread. */
export function distanceNotWideReminder(): string {
  return '이동 거리가 길어도 한곳에 모이면 넓게 흩어졌다고 보지 않아요. 최대 거리뿐 아니라 분포 모양도 함께 살펴보세요.'
}

/**
 * Show the distance≠wide tip only when it is meaningful:
 * - any run is cluster with relatively high max distance, or
 * - comparing 2+ runs (side-by-side invites distance-only thinking).
 * Do not show on a lone first run that is not a high-distance cluster.
 */
export function shouldShowDistanceNotWideReminder(
  runs: Pick<DispersalResult, 'distribution' | 'maxDistanceUnits'>[],
): boolean {
  if (runs.length === 0) return false
  if (runs.length >= 2) return true
  return runs.some(
    (result) =>
      result.distribution === 'cluster' &&
      result.maxDistanceUnits >= CLUSTER_DISTANCE_REMINDER_THRESHOLD,
  )
}
