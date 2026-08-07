import { describe, it, expect } from 'vitest'
import {
  distributionLabel,
  distanceNotWideReminder,
  shouldShowDistanceNotWideReminder,
} from './distributionSummary'
import type { Distribution } from '../types/dispersal'

describe('distributionSummary', () => {
  it('maps Distribution enum to Korean labels', () => {
    const expected: Record<Distribution, string> = {
      cluster: '한곳에 모임',
      directional: '한 방향',
      wide: '넓게 흩어짐',
      pathway: '경로 주변',
      multiPoint: '여러 지점',
    }
    for (const [key, label] of Object.entries(expected) as [
      Distribution,
      string,
    ][]) {
      expect(distributionLabel(key)).toBe(label)
    }
  })

  it('warns that distance is not the same as wide spread', () => {
    const text = distanceNotWideReminder()
    expect(text).toMatch(/분포/)
    expect(text).toMatch(/거리/)
    expect(text).not.toMatch(/폭발/)
  })

  it('hides distance reminder on a lone non-cluster first run', () => {
    expect(
      shouldShowDistanceNotWideReminder([
        { distribution: 'directional', maxDistanceUnits: 6 },
      ]),
    ).toBe(false)
  })

  it('shows reminder for high-distance cluster or 2+ runs', () => {
    expect(
      shouldShowDistanceNotWideReminder([
        { distribution: 'cluster', maxDistanceUnits: 4 },
      ]),
    ).toBe(true)
    expect(
      shouldShowDistanceNotWideReminder([
        { distribution: 'directional', maxDistanceUnits: 3 },
        { distribution: 'wide', maxDistanceUnits: 5 },
      ]),
    ).toBe(true)
  })
})
