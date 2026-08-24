export type EvidenceSelections = {
  shape: string
  mode: string
  condition: string
  distance: string
  distribution: string
  seed: string
  condition2: string
  comparison: string
}

export type EvidenceExpectedValues = EvidenceSelections

export type EvidenceSentenceDraft = {
  sentences: string[]
  ready: boolean
  missingCount: number
  message: string | null
}

const SELECTION_KEYS: (keyof EvidenceSelections)[] = [
  'shape',
  'mode',
  'condition',
  'distance',
  'distribution',
  'seed',
  'condition2',
  'comparison',
]

function allSelectionsPresent(selections: EvidenceSelections): boolean {
  return SELECTION_KEYS.every((key) => selections[key].trim().length > 0)
}

function countMissingSelections(selections: EvidenceSelections): number {
  return SELECTION_KEYS.filter((key) => selections[key].trim().length === 0).length
}

function matchesExpected(
  selections: EvidenceSelections,
  expected: EvidenceExpectedValues,
): boolean {
  return SELECTION_KEYS.every((key) => selections[key] === expected[key])
}

export function buildEvidenceSentences({
  selections,
  expected,
}: {
  selections: EvidenceSelections
  expected: EvidenceExpectedValues
}): EvidenceSentenceDraft {
  const missingCount = countMissingSelections(selections)
  if (missingCount > 0) {
    return {
      sentences: [],
      ready: false,
      missingCount,
      message: `필수 선택 ${missingCount}개를 더 골라 주세요.`,
    }
  }

  if (!matchesExpected(selections, expected)) {
    return {
      sentences: [],
      ready: false,
      missingCount: 0,
      message: '선택한 내용이 관찰 결과와 달라요. 결과 표와 지도를 다시 살펴보세요.',
    }
  }

  if (!allSelectionsPresent(selections)) {
    return {
      sentences: [],
      ready: false,
      missingCount,
      message: '근거 문장의 빈칸을 모두 골라 주세요.',
    }
  }

  const {
    shape,
    mode,
    condition,
    distance,
    distribution,
    seed,
    condition2,
    comparison,
  } = selections

  return {
    ready: true,
    missingCount: 0,
    message: null,
    sentences: [
      `이 씨앗은 ${shape} 모양이라 ${mode} 방식으로 이동할 수 있습니다.`,
      `${condition} 조건에서 평균 이동 거리가 ${distance}이고, 씨앗은 ${distribution} 모양으로 퍼졌습니다.`,
      `가장 멀리 간 조건과 가장 넓게 퍼진 조건은 ${comparison} 때문에 다를 수 있습니다.`,
      `이 결과는 ${seed} 가상 씨앗과 ${condition2} 조건에서 관찰한 결과입니다.`,
    ],
  }
}
