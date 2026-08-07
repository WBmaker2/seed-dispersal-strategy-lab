import { describe, it, expect } from 'vitest'
import { mergeCondition, getDispersalResult } from './dispersalEngine'
import { dispersalMissions } from '../data/dispersalMissions'
import { VARIABLE_OPTIONS } from '../features/seed-dispersal-strategy-lab/ConditionPanel'
import { DEFAULT_CONDITION } from '../features/seed-dispersal-strategy-lab/useDispersalState'
import { nextMissionHref } from '../pages/MissionPage'
import type { DispersalCondition } from '../types/dispersal'

describe('missions 1–4 end-to-end result coverage', () => {
  const dispersalMissions1to4 = dispersalMissions.filter(
    (m) => m.kind === 'dispersal' && Number(m.id) >= 1 && Number(m.id) <= 4,
  )

  it('covers missions 1–4', () => {
    expect(dispersalMissions1to4.map((m) => m.id)).toEqual(['1', '2', '3', '4'])
  })

  for (const mission of dispersalMissions1to4) {
    if (mission.kind !== 'dispersal') continue

    const { variableKey } = mission
    const allowed = VARIABLE_OPTIONS[variableKey]

    it(`mission ${mission.id} has ≥2 UI-reachable values for ${variableKey}`, () => {
      expect(allowed).toBeDefined()
      expect(allowed!.length).toBeGreaterThanOrEqual(2)
    })

    it(`mission ${mission.id}: every allowed ${variableKey} resolves via mergeCondition + getDispersalResult`, () => {
      expect(allowed).toBeDefined()
      const seedId = mission.seedIds[0]
      expect(seedId).toBeTruthy()

      for (const value of allowed!) {
        const condition = mergeCondition(mission.fixedConditions, {
          ...DEFAULT_CONDITION,
          [variableKey]: value,
        } as DispersalCondition)

        expect(() => getDispersalResult(mission, seedId, condition)).not.toThrow()
        const result = getDispersalResult(mission, seedId, condition)
        expect(result.seedId).toBe(seedId)
        expect(result.explanation).toBeTruthy()
        expect(result.explanation).not.toMatch(/폭발/)
      }
    })
  }
})

describe('mission next-link chain 1→2→3→4→5', () => {
  it('nextMissionHref chains missions then report', () => {
    expect(nextMissionHref('1')).toBe('/mission/2')
    expect(nextMissionHref('2')).toBe('/mission/3')
    expect(nextMissionHref('3')).toBe('/mission/4')
    expect(nextMissionHref('4')).toBe('/mission/5')
    expect(nextMissionHref('5')).toBe('/report')
  })
})
