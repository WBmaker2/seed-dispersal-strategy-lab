import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SeedCluePanel } from './SeedCluePanel'
import { seedCards } from '../../data/seedCards'

const fluffy = seedCards.find((seed) => seed.id === 'fluffy')!

describe('SeedCluePanel', () => {
  it('keeps mission clues hidden until the learner opens them', async () => {
    const user = userEvent.setup()
    render(<SeedCluePanel seed={fluffy} onContinue={vi.fn()} />)

    expect(screen.queryByText(fluffy.shapeClues[0])).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '씨앗 단서 보기' }))

    expect(screen.getByText(fluffy.shapeClues[0])).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: '단서를 확인했어요' }),
    ).toHaveClass('gi-pulse')
  })

  it('continues only after the learner has opened the clues', async () => {
    const user = userEvent.setup()
    const onContinue = vi.fn()
    render(<SeedCluePanel seed={fluffy} onContinue={onContinue} />)

    expect(
      screen.queryByRole('button', { name: '단서를 확인했어요' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '씨앗 단서 보기' }))
    await user.click(screen.getByRole('button', { name: '단서를 확인했어요' }))

    expect(onContinue).toHaveBeenCalledTimes(1)
  })
})
