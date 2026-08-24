import { describe, expect, it } from 'vitest'
import { isStrategyReportPayload } from './reportPayloadGuard'

const validPayload = {
  missionId: '5',
  missionTitle: '하류 습지에 도착하려면?',
  strategyGoal: 'goal:reachDownstreamWetland',
  strategyGoalLabel: '하류 습지에 도달',
  seedId: 'waterPouch',
  seedName: '물주머니 씨앗',
  mode: 'water',
  condition: {
    windStrength: 'gentle',
    windDirection: 'right',
    waterFlow: 'fast',
    animalPath: 'medium',
    podElasticity: 'medium',
    obstacleLevel: 'none',
  },
  result: {
    seedId: 'waterPouch',
    conditionKey: 'test',
    meanDistanceUnits: 8,
    maxDistanceUnits: 12,
    distribution: 'directional',
    landingZones: ['zone:waterEdge', 'zone:downstreamWetland'],
    explanation: '물에 떠서 하류로 흘러가요.',
  },
  sentences: ['문장 1', '문장 2', '문장 3', '문장 4'],
  note: '',
} as const

describe('isStrategyReportPayload', () => {
  it('accepts the complete report payload shape', () => {
    expect(isStrategyReportPayload(validPayload)).toBe(true)
  })

  it.each([
    null,
    undefined,
    {},
    { ...validPayload, sentences: ['문장 하나'] },
    { ...validPayload, result: { ...validPayload.result, meanDistanceUnits: '8' } },
    { ...validPayload, condition: { ...validPayload.condition, waterFlow: 'rushing' } },
  ])('rejects malformed payload %#', (value) => {
    expect(isStrategyReportPayload(value)).toBe(false)
  })
})
