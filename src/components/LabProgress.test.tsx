import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LabProgress } from './LabProgress'

const steps = [
  { id: 'observe', label: '관찰' },
  { id: 'predict', label: '예측' },
  { id: 'compare', label: '비교' },
]

describe('LabProgress', () => {
  it('marks the current learner step and previous steps', () => {
    render(
      <LabProgress
        steps={steps}
        currentStep="predict"
      />,
    )

    expect(screen.getByRole('list', { name: '미션 진행 단계' })).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: /예측/ })).toHaveAttribute(
      'aria-current',
      'step',
    )
    expect(screen.getByRole('listitem', { name: /관찰/ })).toHaveAttribute(
      'data-complete',
      'true',
    )
    expect(screen.getByRole('listitem', { name: /비교/ })).toHaveAttribute(
      'data-complete',
      'false',
    )
  })
})
