import type { DispersalMission } from '../types/dispersal'
import { seedCards } from './seedCards'

export const dispersalMissions: DispersalMission[] = [
  {
    id: '1',
    title: '바람이 세질수록 어디로?',
    kind: 'dispersal',
    seedIds: ['fluffy'],
    variableKey: 'windStrength',
    fixedConditions: {
      windDirection: 'right',
      waterFlow: 'none',
      animalPath: 'short',
      podElasticity: 'low',
      obstacleLevel: 'none',
    },
    acceptedComparisons: ['mode:wind', 'zone:windPlain'],
    evidencePrompts: [
      '바람의 세기가 달라지면 솜털 씨앗은 어디에 더 많이 떨어지나요?',
      '어느 쪽으로 날아가는지 방향을 말해 보세요.',
    ],
  },
  {
    id: '2',
    title: '물의 흐름이 바뀌면?',
    kind: 'dispersal',
    seedIds: ['waterPouch'],
    variableKey: 'waterFlow',
    fixedConditions: {
      windStrength: 'none',
      windDirection: 'right',
      animalPath: 'short',
      podElasticity: 'low',
      obstacleLevel: 'none',
    },
    acceptedComparisons: ['mode:water', 'zone:downstreamWetland'],
    evidencePrompts: [
      '물의 흐름이 느릴 때와 빠를 때 도착 지점이 어떻게 다른가요?',
      '장애물이 없을 때 물주머니 씨앗은 어디까지 갈 수 있나요?',
    ],
  },
  {
    id: '3',
    title: '동물이 얼마나 멀리 가나?',
    kind: 'dispersal',
    seedIds: ['hook'],
    variableKey: 'animalPath',
    fixedConditions: {
      windStrength: 'none',
      windDirection: 'right',
      waterFlow: 'none',
      podElasticity: 'low',
      obstacleLevel: 'none',
    },
    acceptedComparisons: ['mode:animal', 'zone:animalTrail'],
    evidencePrompts: [
      '동물이 짧은 길과 긴 길을 갈 때 씨앗은 어디에 떨어지나요?',
      '갈고리 씨앗이 붙어서 이동한 흔적을 찾아보세요.',
    ],
  },
  {
    id: '4',
    title: '꼬투리가 더 세게 튕기면?',
    kind: 'dispersal',
    seedIds: ['popPod'],
    variableKey: 'podElasticity',
    fixedConditions: {
      windStrength: 'none',
      windDirection: 'right',
      waterFlow: 'none',
      animalPath: 'short',
      obstacleLevel: 'none',
    },
    acceptedComparisons: ['mode:pod', 'zone:podGarden'],
    evidencePrompts: [
      '꼬투리가 튕기는 힘이 달라지면 씨앗이 가는 거리는 어떻게 변하나요?',
      '한 곳으로 모이나요, 여러 곳으로 퍼지나요?',
    ],
  },
  {
    id: '5',
    title: '하류 습지에 도착하려면?',
    kind: 'strategy',
    seedIds: seedCards.map((s) => s.id),
    strategyGoal: 'goal:reachDownstreamWetland',
    fixedConditions: {
      windStrength: 'gentle',
      windDirection: 'right',
      waterFlow: 'fast',
      animalPath: 'medium',
      podElasticity: 'medium',
      obstacleLevel: 'none',
    },
    acceptedComparisons: ['mode:water', 'zone:downstreamWetland'],
    evidencePrompts: [
      '네 가지 씨앗 중 하류 습지에 도착하기에 알맞은 것은 무엇인가요?',
      '어떤 방식(바람·물·동물·꼬투리)이 목표에 맞는지 비교해 보세요.',
    ],
  },
]
