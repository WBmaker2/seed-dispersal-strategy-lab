import { describe, it, expect } from 'vitest'
import { judgeStrategyChoice } from './strategyJudge'
import type { DispersalResult } from '../types/dispersal'

function result(
  overrides: Partial<DispersalResult> & Pick<DispersalResult, 'landingZones'>,
): DispersalResult {
  return {
    seedId: 'waterPouch',
    conditionKey: 'test',
    meanDistanceUnits: 8,
    maxDistanceUnits: 12,
    distribution: 'directional',
    explanation: '테스트',
    ...overrides,
  }
}

describe('judgeStrategyChoice', () => {
  const accepted = ['mode:water', 'zone:downstreamWetland'] as const

  it('accepts water mode with downstream wetland landing', () => {
    const judged = judgeStrategyChoice({
      goal: 'goal:reachDownstreamWetland',
      selectedSeedId: 'waterPouch',
      selectedMode: 'water',
      result: result({
        landingZones: ['zone:waterEdge', 'zone:downstreamWetland'],
      }),
      acceptedComparisons: [...accepted],
    })
    expect(judged.ok).toBe(true)
    expect(judged.feedback.length).toBeGreaterThan(0)
    expect(judged.feedback).not.toMatch(/틀렸/)
    expect(judged.feedback).not.toMatch(/폭발/)
  })

  it('rejects wind mode landing off map', () => {
    const judged = judgeStrategyChoice({
      goal: 'goal:reachDownstreamWetland',
      selectedSeedId: 'fluffy',
      selectedMode: 'wind',
      result: result({
        seedId: 'fluffy',
        landingZones: ['zone:offMap'],
        meanDistanceUnits: 10,
        maxDistanceUnits: 14,
      }),
      acceptedComparisons: [...accepted],
    })
    expect(judged.ok).toBe(false)
    expect(judged.feedback.length).toBeGreaterThan(0)
    expect(judged.feedback).not.toMatch(/틀렸/)
    expect(judged.feedback).not.toMatch(/폭발/)
  })

  it('rejects a result that belongs to a different selected seed', () => {
    const judged = judgeStrategyChoice({
      goal: 'goal:reachDownstreamWetland',
      selectedSeedId: 'fluffy',
      selectedMode: 'water',
      result: result({
        seedId: 'waterPouch',
        landingZones: ['zone:waterEdge', 'zone:downstreamWetland'],
      }),
      acceptedComparisons: [...accepted],
    })

    expect(judged.ok).toBe(false)
    expect(judged.feedback).not.toContain('goal:')
    expect(judged.feedback).not.toContain('zone:')
  })
})
