import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { seedCards } from '../../data/seedCards'
import { formatConditionSummary } from './reportPayload'
import { DEFAULT_CONDITION } from './useDispersalState'
import { EvidenceSentenceBuilder } from './EvidenceSentenceBuilder'

const seed = seedCards.find((item) => item.id === 'waterPouch')!
const condition = { ...DEFAULT_CONDITION, waterFlow: 'fast' as const }
const result = {
  seedId: seed.id,
  conditionKey: 'test',
  meanDistanceUnits: 8,
  maxDistanceUnits: 12,
  distribution: 'directional' as const,
  landingZones: ['zone:waterEdge', 'zone:downstreamWetland'],
  explanation: '물에 떠서 하류로 흘러가요.',
}

describe('EvidenceSentenceBuilder', () => {
  it('starts empty and reports that seven selections remain after one choice', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <EvidenceSentenceBuilder
        seed={seed}
        mode="water"
        condition={condition}
        result={result}
        onChange={onChange}
      />,
    )

    expect(screen.getByRole('combobox', { name: '모양' })).toHaveValue('')
    await user.selectOptions(
      screen.getByRole('combobox', { name: '모양' }),
      '공기 주머니가 있는',
    )

    expect(screen.getByRole('status')).toHaveTextContent('필수 선택 7개')
    expect(onChange).toHaveBeenLastCalledWith([], false)
  })

  it('reports four sentences only after all observed facts are selected', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <EvidenceSentenceBuilder
        seed={seed}
        mode="water"
        condition={condition}
        result={result}
        onChange={onChange}
      />,
    )

    const conditionText = formatConditionSummary(condition)
    const selections: Record<string, string> = {
      모양: '공기 주머니가 있는',
      '이동 방식': '물',
      조건: conditionText,
      '평균 거리': '8칸',
      '분포 모양': '한 방향',
      '거리와 분포가 다른 이유':
        '거리는 얼마나 갔는지, 분포는 어떻게 모였는지를 나타내는 기준이기',
      '씨앗 이름': '물주머니',
      '관찰 조건': conditionText,
    }

    for (const [label, value] of Object.entries(selections)) {
      await user.selectOptions(screen.getByRole('combobox', { name: label }), value)
    }

    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1] as [
      string[],
      boolean,
    ]
    const [sentences, ready] = lastCall
    expect(ready).toBe(true)
    expect(sentences).toHaveLength(4)
    expect(sentences[2]).toContain('거리는 얼마나 갔는지')
    expect(screen.getByRole('status')).toHaveTextContent('네 개를 완성했어요')
  })
})
