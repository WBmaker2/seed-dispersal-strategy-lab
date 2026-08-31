import { describe, expect, it } from 'vitest'
import {
  buildEvidenceSentences,
  type EvidenceExpectedValues,
  type EvidenceSelections,
} from './evidenceSentences'

const expected: EvidenceExpectedValues = {
  shape: '공기 주머니가 있는',
  mode: '물',
  condition: '물 흐름 빠름',
  distance: '8칸',
  distribution: '한 방향',
  seed: '물주머니',
  condition2: '물 흐름 빠름',
  comparison: '거리는 얼마나 갔는지, 분포는 어떻게 모였는지를 나타내는 기준이기',
}

function selections(overrides: Partial<EvidenceSelections> = {}): EvidenceSelections {
  return {
    shape: '',
    mode: '',
    condition: '',
    distance: '',
    distribution: '',
    seed: '',
    condition2: '',
    comparison: '',
    ...overrides,
  }
}

describe('buildEvidenceSentences', () => {
  it('is not ready when only the shape is selected', () => {
    const draft = buildEvidenceSentences({
      selections: selections({ shape: '갈고리가 달린' }),
      expected,
    })

    expect(draft.ready).toBe(false)
    expect(draft.sentences).toHaveLength(0)
    expect(draft.missingCount).toBe(7)
  })

  it('returns four sentences only after every correct selection is present', () => {
    const draft = buildEvidenceSentences({
      selections: selections(expected),
      expected,
    })

    expect(draft.ready).toBe(true)
    expect(draft.sentences).toHaveLength(4)
    expect(draft.sentences[2]).toContain(expected.comparison)
  })

  it('does not mark a complete but factually wrong selection as ready', () => {
    const draft = buildEvidenceSentences({
      selections: selections({ ...expected, distribution: '넓게 흩어짐' }),
      expected,
    })

    expect(draft.ready).toBe(false)
    expect(draft.missingCount).toBe(0)
    expect(draft.message).toContain('관찰 결과')
  })
})
