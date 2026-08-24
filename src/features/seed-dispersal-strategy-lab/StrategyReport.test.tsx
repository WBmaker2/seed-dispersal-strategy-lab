import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrategyReport } from './StrategyReport'
import {
  REPORT_STORAGE_KEY,
  formatReportText,
  loadReportPayload,
  saveReportPayload,
  type StrategyReportPayload,
} from './reportPayload'
import { DEFAULT_CONDITION } from './useDispersalState'

const samplePayload: StrategyReportPayload = {
  missionId: '5',
  missionTitle: '하류 습지에 도착하려면?',
  strategyGoal: 'goal:reachDownstreamWetland',
  strategyGoalLabel: '하류 습지에 도달',
  seedId: 'waterPouch',
  seedName: '물주머니 씨앗',
  mode: 'water',
  condition: {
    ...DEFAULT_CONDITION,
    waterFlow: 'fast',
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
  sentences: [
    '이 씨앗은 공기 주머니가 있는 모양이라 물 방식으로 이동할 수 있습니다.',
    '물 흐름 빠름 조건에서 평균 이동 거리가 8칸이고, 씨앗은 한 방향 모양으로 퍼졌습니다.',
    '가장 멀리 간 조건과 가장 넓게 퍼진 조건은 평균 이동 거리와 분포 모양이 서로 다른 기준이기 때문에 다를 수 있습니다.',
    '이 결과는 물주머니 가상 씨앗과 물 흐름 빠름 조건에서 관찰한 결과입니다.',
  ],
  note: '',
}

describe('reportPayload', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('saves and loads payload via sessionStorage', () => {
    expect(saveReportPayload(samplePayload)).toBe(true)
    expect(sessionStorage.getItem(REPORT_STORAGE_KEY)).toBeTruthy()
    expect(loadReportPayload()).toEqual(samplePayload)
  })

  it('returns null for malformed stored data and false when storage is unavailable', () => {
    sessionStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify({ seedId: 'x' }))
    expect(loadReportPayload()).toBeNull()

    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('storage blocked')
    })
    expect(saveReportPayload(samplePayload)).toBe(false)
    setItem.mockRestore()
  })

  it('formatReportText includes seed, mode, distances, and sentences', () => {
    const text = formatReportText(samplePayload)
    expect(text).toContain('물주머니 씨앗')
    expect(text).toContain('물')
    expect(text).toContain('평균 거리: 8칸')
    expect(text).toContain('최대 거리: 12칸')
    expect(text).toContain('하류 습지')
    expect(text).toContain(samplePayload.sentences[0])
  })
})

describe('StrategyReport', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('renders facts and copies full report text', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(<StrategyReport payload={samplePayload} persistNote={false} />)

    expect(screen.getByText('물주머니 씨앗')).toBeInTheDocument()
    expect(screen.getByText('하류 습지에 도달')).toBeInTheDocument()
    expect(screen.getByText(samplePayload.sentences[0])).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '보고서 복사' }))
    expect(writeText).toHaveBeenCalledWith(formatReportText(samplePayload))
    expect(screen.getByRole('status')).toHaveTextContent('복사했어요')
  })

  it('falls back to a temporary textarea when the clipboard API is unavailable', async () => {
    const user = userEvent.setup()
    const execCommand = vi.fn(() => true)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: execCommand,
    })

    render(<StrategyReport payload={samplePayload} persistNote={false} />)

    await user.click(screen.getByRole('button', { name: '보고서 복사' }))

    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(screen.getByRole('status')).toHaveTextContent('복사했어요')
  })
})
