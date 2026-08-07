import type { DispersalCondition, DispersalResult } from '../types/dispersal'

function conditionKey(
  seedId: string,
  condition: DispersalCondition,
): string {
  const parts = (Object.keys(condition) as (keyof DispersalCondition)[])
    .sort()
    .map((key) => `${key}=${condition[key]}`)
  return [seedId, ...parts].join('|')
}

function result(
  seedId: string,
  condition: DispersalCondition,
  data: Omit<DispersalResult, 'seedId' | 'conditionKey'>,
): DispersalResult {
  return {
    seedId,
    conditionKey: conditionKey(seedId, condition),
    ...data,
  }
}

/** Mission 1 — wind strength varies; other fields match fixedConditions + variable. */
const m1Base = {
  windDirection: 'right',
  waterFlow: 'none',
  animalPath: 'short',
  podElasticity: 'low',
  obstacleLevel: 'none',
} as const

/** Mission 2 — water flow varies. */
const m2Base = {
  windStrength: 'none',
  windDirection: 'right',
  animalPath: 'short',
  podElasticity: 'low',
  obstacleLevel: 'none',
} as const

/** Mission 3 — animal path varies. */
const m3Base = {
  windStrength: 'none',
  windDirection: 'right',
  waterFlow: 'none',
  podElasticity: 'low',
  obstacleLevel: 'none',
} as const

/** Mission 4 — pod elasticity varies. */
const m4Base = {
  windStrength: 'none',
  windDirection: 'right',
  waterFlow: 'none',
  animalPath: 'short',
  obstacleLevel: 'none',
} as const

/** Mission 5 — all conditions fixed (strategy). */
const m5Fixed: DispersalCondition = {
  windStrength: 'gentle',
  windDirection: 'right',
  waterFlow: 'fast',
  animalPath: 'medium',
  podElasticity: 'medium',
  obstacleLevel: 'none',
}

export const dispersalResults: Record<string, DispersalResult[]> = {
  '1': [
    result('fluffy', { ...m1Base, windStrength: 'gentle' }, {
      meanDistanceUnits: 3,
      maxDistanceUnits: 5,
      distribution: 'directional',
      landingZones: ['zone:windPlain'],
      explanation:
        '약한 바람에도 솜털 씨앗이 바람 평원 쪽으로 조금씩 날아가요.',
    }),
    result('fluffy', { ...m1Base, windStrength: 'strong' }, {
      meanDistanceUnits: 7,
      maxDistanceUnits: 10,
      distribution: 'directional',
      landingZones: ['zone:windPlain', 'zone:offMap'],
      explanation:
        '강한 바람이 불면 솜털 씨앗이 더 멀리 날아가고, 일부는 지도 밖으로 빠져요.',
    }),
  ],
  '2': [
    result('waterPouch', { ...m2Base, waterFlow: 'slow' }, {
      meanDistanceUnits: 2,
      maxDistanceUnits: 4,
      distribution: 'directional',
      landingZones: ['zone:waterEdge'],
      explanation:
        '물 흐름이 느리면 물주머니 씨앗이 물가 근처에 머물러요.',
    }),
    result('waterPouch', { ...m2Base, waterFlow: 'fast' }, {
      meanDistanceUnits: 6,
      maxDistanceUnits: 9,
      distribution: 'directional',
      landingZones: ['zone:waterEdge', 'zone:downstreamWetland'],
      explanation:
        '물 흐름이 빠르면 물주머니 씨앗이 하류 습지까지 흘러가요.',
    }),
  ],
  '3': [
    result('hook', { ...m3Base, animalPath: 'short' }, {
      meanDistanceUnits: 2,
      maxDistanceUnits: 3,
      distribution: 'cluster',
      landingZones: ['zone:animalTrail'],
      explanation:
        '동물이 짧은 길을 가면 갈고리 씨앗이 동물 길 근처에 모여 떨어져요.',
    }),
    result('hook', { ...m3Base, animalPath: 'medium' }, {
      meanDistanceUnits: 4,
      maxDistanceUnits: 6,
      distribution: 'pathway',
      landingZones: ['zone:animalTrail'],
      explanation:
        '동물이 중간 길을 가면 갈고리 씨앗이 동물 길을 따라 떨어져요.',
    }),
    result('hook', { ...m3Base, animalPath: 'long' }, {
      meanDistanceUnits: 7,
      maxDistanceUnits: 9,
      distribution: 'pathway',
      landingZones: ['zone:animalTrail'],
      explanation:
        '동물이 긴 길을 가면 갈고리 씨앗이 동물 길을 따라 멀리까지 퍼져요.',
    }),
  ],
  '4': [
    result('popPod', { ...m4Base, podElasticity: 'low' }, {
      meanDistanceUnits: 1,
      maxDistanceUnits: 2,
      distribution: 'cluster',
      landingZones: ['zone:podGarden'],
      explanation:
        '꼬투리 탄력이 낮으면 씨앗이 화단 가까이에서 살짝만 튕겨요.',
    }),
    result('popPod', { ...m4Base, podElasticity: 'medium' }, {
      meanDistanceUnits: 3,
      maxDistanceUnits: 5,
      distribution: 'wide',
      landingZones: ['zone:podGarden'],
      explanation:
        '꼬투리 탄력이 보통이면 씨앗이 화단 주변으로 더 멀리 튕겨 나가요.',
    }),
    result('popPod', { ...m4Base, podElasticity: 'high' }, {
      meanDistanceUnits: 5,
      maxDistanceUnits: 8,
      distribution: 'multiPoint',
      landingZones: ['zone:podGarden'],
      explanation:
        '꼬투리 탄력이 높으면 씨앗이 여러 지점으로 튕겨 화단 곳곳에 떨어져요.',
    }),
  ],
  '5': [
    result('fluffy', m5Fixed, {
      meanDistanceUnits: 4,
      maxDistanceUnits: 6,
      distribution: 'directional',
      landingZones: ['zone:windPlain'],
      explanation:
        '약한 바람과 빠른 물 조건에서도 솜털 씨앗은 주로 바람 평원으로 날아가요.',
    }),
    result('waterPouch', m5Fixed, {
      meanDistanceUnits: 7,
      maxDistanceUnits: 9,
      distribution: 'directional',
      landingZones: ['zone:waterEdge', 'zone:downstreamWetland'],
      explanation:
        '빠른 물 흐름 덕분에 물주머니 씨앗이 하류 습지에 도착해요.',
    }),
    result('hook', m5Fixed, {
      meanDistanceUnits: 4,
      maxDistanceUnits: 6,
      distribution: 'pathway',
      landingZones: ['zone:animalTrail'],
      explanation:
        '중간 길이의 동물 길을 따라 갈고리 씨앗이 동물 길 주변에 떨어져요.',
    }),
    result('popPod', m5Fixed, {
      meanDistanceUnits: 3,
      maxDistanceUnits: 5,
      distribution: 'wide',
      landingZones: ['zone:podGarden'],
      explanation:
        '보통 탄력의 꼬투리가 씨앗을 튕겨 화단 주변에 퍼뜨려요.',
    }),
  ],
}
