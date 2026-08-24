import { describe, expect, it } from 'vitest'
import { makeConditionKey } from './conditionKey'
import type { DispersalCondition } from '../types/dispersal'

const baseCondition: DispersalCondition = {
  windStrength: 'gentle',
  windDirection: 'right',
  waterFlow: 'none',
  animalPath: 'short',
  podElasticity: 'low',
  obstacleLevel: 'none',
}

describe('makeConditionKey', () => {
  it('creates a stable key independent of object insertion order', () => {
    const reordered = {
      obstacleLevel: 'none',
      podElasticity: 'low',
      animalPath: 'short',
      waterFlow: 'none',
      windDirection: 'right',
      windStrength: 'gentle',
    } satisfies DispersalCondition

    expect(makeConditionKey('fluffy', baseCondition)).toBe(
      makeConditionKey('fluffy', reordered),
    )
  })

  it('changes when a condition changes', () => {
    expect(
      makeConditionKey('fluffy', baseCondition),
    ).not.toBe(
      makeConditionKey('fluffy', { ...baseCondition, windStrength: 'strong' }),
    )
  })
})
