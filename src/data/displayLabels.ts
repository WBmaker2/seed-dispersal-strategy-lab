import type {
  DispersalCondition,
  DispersalMode,
} from '../types/dispersal'

export const MODE_LABELS: Record<DispersalMode, string> = {
  wind: '바람',
  water: '물',
  animal: '동물',
  pod: '탄성 꼬투리',
}

/** Text marks so mode cues are never color-only. */
export const MODE_MARKS: Record<DispersalMode, string> = {
  wind: '바',
  water: '물',
  animal: '동',
  pod: '꼬',
}

export const STRATEGY_GOAL_LABELS: Record<string, string> = {
  'goal:reachDownstreamWetland': '하류 습지에 도달',
  'goal:spreadMultiPoint': '여러 곳에 퍼짐',
  'goal:followAnimalTrail': '동물 길 주변에 퍼짐',
  'goal:farTravel': '멀리 이동',
}

export const DISPERSAL_STEP_LABELS: Record<string, string> = {
  observe: '관찰',
  predict: '예측',
  condition: '조건',
  run: '실행',
  compare: '비교',
}

export const STRATEGY_STEP_LABELS: Record<string, string> = {
  readGoal: '목표 확인',
  chooseSeedAndMode: '씨앗·방식 선택',
  showFixedResult: '결과 보기',
  evidence: '근거',
  report: '보고서',
}

export const ZONE_LABELS: Record<string, string> = {
  'zone:windPlain': '바람 평원',
  'zone:waterEdge': '물가',
  'zone:downstreamWetland': '하류 습지',
  'zone:animalTrail': '동물 길',
  'zone:podGarden': '꼬투리 화단',
  'zone:offMap': '지도 밖',
}

export const CONDITION_KEY_LABELS: Record<keyof DispersalCondition, string> = {
  windStrength: '바람 세기',
  windDirection: '바람 방향',
  waterFlow: '물 흐름',
  animalPath: '동물 길',
  podElasticity: '꼬투리가 튕기는 힘',
  obstacleLevel: '장애물',
}

export const CONDITION_VALUE_LABELS: {
  [K in keyof DispersalCondition]: Record<DispersalCondition[K], string>
} = {
  windStrength: { none: '없음', gentle: '약함', strong: '강함' },
  windDirection: { left: '왼쪽', right: '오른쪽', upwind: '맞바람' },
  waterFlow: { none: '없음', slow: '느림', fast: '빠름' },
  animalPath: { short: '짧음', medium: '보통', long: '김' },
  podElasticity: { low: '낮음', medium: '보통', high: '높음' },
  obstacleLevel: { none: '없음', some: '있음' },
}

/** UI-reachable values for each dispersal mission variableKey. */
export const VARIABLE_OPTIONS: {
  [K in keyof DispersalCondition]?: DispersalCondition[K][]
} = {
  windStrength: ['gentle', 'strong'],
  waterFlow: ['slow', 'fast'],
  animalPath: ['short', 'medium', 'long'],
  podElasticity: ['low', 'medium', 'high'],
}

export const CONDITION_ORDER: (keyof DispersalCondition)[] = [
  'windStrength',
  'windDirection',
  'waterFlow',
  'animalPath',
  'podElasticity',
  'obstacleLevel',
]
