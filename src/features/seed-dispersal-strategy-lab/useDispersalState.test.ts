import { describe, it, expect } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useDispersalState } from './useDispersalState'
import { DUAL_VARIABLE_MESSAGE } from '../../lib/dispersalEngine'
import { dispersalMissions } from '../../data/dispersalMissions'

describe('useDispersalState', () => {
  it('returns null mission for unknown id', () => {
    const { result } = renderHook(() => useDispersalState('999'))
    expect(result.current.mission).toBeNull()
  })

  it('loads dispersal mission and inits condition via mergeCondition', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    const mission = dispersalMissions.find((m) => m.id === '1')!
    expect(result.current.mission).toEqual(mission)
    expect(result.current.step).toBe('observe')
    expect(result.current.pulseTarget).toBe('clues')
    expect(result.current.selectedSeedId).toBe('fluffy')
    expect(result.current.condition.windDirection).toBe('right')
    expect(result.current.condition.windStrength).toBe('gentle')
    expect(result.current.runs).toEqual([])
    expect(result.current.feedback).toBeNull()
    expect(result.current.predictedMode).toBeNull()
  })

  it('loads strategy mission at readGoal with goal pulse', () => {
    const { result } = renderHook(() => useDispersalState('5'))
    expect(result.current.mission?.kind).toBe('strategy')
    expect(result.current.step).toBe('readGoal')
    expect(result.current.pulseTarget).toBe('goal')
    expect(result.current.condition.waterFlow).toBe('fast')
  })

  it('openClues advances observe → predict', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.openClues()
    })
    expect(result.current.step).toBe('predict')
  })

  it('setPredictedMode and nextStep move to condition with condition pulse', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.openClues()
      result.current.setPredictedMode('wind')
      result.current.nextStep()
    })
    expect(result.current.predictedMode).toBe('wind')
    expect(result.current.step).toBe('condition')
    expect(result.current.pulseTarget).toBe('condition')
  })

  it('does not skip observe or predict prerequisites', () => {
    const { result } = renderHook(() => useDispersalState('1'))

    act(() => {
      result.current.nextStep()
    })
    expect(result.current.step).toBe('observe')

    act(() => {
      result.current.openClues()
      result.current.nextStep()
    })
    expect(result.current.step).toBe('predict')
  })

  it('does not run a result before the run step', () => {
    const { result } = renderHook(() => useDispersalState('1'))

    act(() => {
      result.current.run()
    })

    expect(result.current.runs).toEqual([])
    expect(result.current.step).toBe('observe')
  })

  it('setVariable updates only the mission variableKey', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.setVariable('windStrength', 'strong')
    })
    expect(result.current.condition.windStrength).toBe('strong')
    expect(result.current.feedback).toBeNull()
  })

  it('setVariable on locked key sets dual-variable feedback', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.setVariable('windDirection', 'left')
    })
    expect(result.current.condition.windDirection).toBe('right')
    expect(result.current.feedback).toBe(DUAL_VARIABLE_MESSAGE)
  })

  it('run appends result and advances to compare', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.openClues()
      result.current.setPredictedMode('wind')
      result.current.nextStep()
      result.current.nextStep()
      result.current.setVariable('windStrength', 'strong')
      result.current.run()
    })
    expect(result.current.runs).toHaveLength(1)
    expect(result.current.runs[0].seedId).toBe('fluffy')
    expect(result.current.step).toBe('compare')
    expect(result.current.pulseTarget).toBe('compare')
  })

  it('locks progression after one run and unlocks it after a second run', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.openClues()
      result.current.setPredictedMode('wind')
      result.current.nextStep()
      result.current.nextStep()
      result.current.run()
    })

    expect(result.current.runs).toHaveLength(1)
    expect(result.current.comparisonReady).toBe(false)

    act(() => {
      result.current.setVariable('windStrength', 'strong')
      result.current.run()
    })

    expect(result.current.runs).toHaveLength(2)
    expect(result.current.comparisonReady).toBe(true)
  })

  it('reset restores initial dispersal state', () => {
    const { result } = renderHook(() => useDispersalState('1'))
    act(() => {
      result.current.openClues()
      result.current.setPredictedMode('wind')
      result.current.setVariable('windStrength', 'strong')
      result.current.run()
      result.current.reset()
    })
    expect(result.current.step).toBe('observe')
    expect(result.current.runs).toEqual([])
    expect(result.current.predictedMode).toBeNull()
    expect(result.current.condition.windStrength).toBe('gentle')
    expect(result.current.pulseTarget).toBe('clues')
    expect(result.current.feedback).toBeNull()
  })

  it('strategy: choose seed/mode, run fixed result, advance toward report', () => {
    const { result } = renderHook(() => useDispersalState('5'))
    act(() => {
      result.current.nextStep()
    })
    expect(result.current.step).toBe('chooseSeedAndMode')
    expect(result.current.pulseTarget).toBe('choose')

    act(() => {
      result.current.setSelectedSeedId('waterPouch')
      result.current.setPredictedMode('water')
      result.current.run()
    })
    expect(result.current.runs).toHaveLength(1)
    expect(result.current.step).toBe('showFixedResult')
    expect(result.current.pulseTarget).toBe('result')
    expect(result.current.feedback).toBeTruthy()
    expect(result.current.feedback).not.toMatch(/틀렸/)

    act(() => {
      result.current.nextStep()
    })
    expect(result.current.step).toBe('evidence')
    expect(result.current.pulseTarget).toBe('evidence')
    expect(result.current.feedback).toBeNull()

    act(() => {
      result.current.nextStep()
    })
    expect(result.current.step).toBe('report')
    expect(result.current.pulseTarget).toBe('report')
  })
})
