import { describe, it, expect } from 'vitest'
import {
  mergeCondition,
  assertSingleVariableChange,
  getDispersalResult,
  DUAL_VARIABLE_MESSAGE,
} from './dispersalEngine'
import { dispersalMissions } from '../data/dispersalMissions'
import type { DispersalCondition } from '../types/dispersal'

const base: DispersalCondition = {
  windStrength: 'gentle',
  windDirection: 'right',
  waterFlow: 'none',
  animalPath: 'short',
  podElasticity: 'low',
  obstacleLevel: 'none',
}

describe('dispersalEngine', () => {
  it('is deterministic for same inputs', () => {
    const mission = dispersalMissions.find((m) => m.id === '1')!
    const c = mergeCondition(mission.fixedConditions, {
      ...base,
      windStrength: 'strong',
    })
    const a = getDispersalResult(mission, 'fluffy', c)
    const b = getDispersalResult(mission, 'fluffy', c)
    expect(a).toEqual(b)
  })

  it('blocks changing a locked key with design dual-variable message', () => {
    const mission = dispersalMissions.find((m) => m.id === '1')!
    expect(DUAL_VARIABLE_MESSAGE).toBe(
      '무엇 때문에 달라졌는지 알기 어려워요',
    )
    expect(() =>
      assertSingleVariableChange(mission, base, {
        ...base,
        windStrength: 'strong',
        windDirection: 'left',
      }),
    ).toThrow(DUAL_VARIABLE_MESSAGE)
  })

  it('mission 2 only varies waterFlow', () => {
    const mission = dispersalMissions.find((m) => m.id === '2')!
    expect(mission.kind).toBe('dispersal')
    if (mission.kind === 'dispersal') {
      expect(mission.variableKey).toBe('waterFlow')
      expect(mission.fixedConditions.obstacleLevel).toBe('none')
    }
  })
})
