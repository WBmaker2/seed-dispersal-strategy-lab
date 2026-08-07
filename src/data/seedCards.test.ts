import { describe, it, expect } from 'vitest'
import { seedCards } from './seedCards'
import { dispersalMissions } from './dispersalMissions'

describe('seedCards', () => {
  it('has four virtual seeds with expected modes', () => {
    expect(seedCards).toHaveLength(4)
    expect(seedCards.map((s) => s.mode).sort()).toEqual(
      ['animal', 'pod', 'water', 'wind'].sort(),
    )
  })
})

describe('dispersalMissions', () => {
  it('mission 2 only varies waterFlow with obstacleLevel none', () => {
    const mission = dispersalMissions.find((m) => m.id === '2')!
    expect(mission.kind).toBe('dispersal')
    if (mission.kind === 'dispersal') {
      expect(mission.variableKey).toBe('waterFlow')
      expect(mission.fixedConditions.obstacleLevel).toBe('none')
    }
  })
})
