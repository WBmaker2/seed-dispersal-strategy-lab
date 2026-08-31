import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SeedCard } from './SeedCard'
import { seedCards } from '../../data/seedCards'
import { feedbackRules } from '../../data/feedbackRules'

const fluffy = seedCards.find((s) => s.id === 'fluffy')!

describe('SeedCard', () => {
  it('keeps shape clues hidden until the learner opens the card', async () => {
    const user = userEvent.setup()
    render(<SeedCard seed={fluffy} />)

    expect(screen.queryByText(fluffy.shapeClues[0])).not.toBeInTheDocument()
    expect(screen.queryByText(/이동 방식:/)).not.toBeInTheDocument()
    expect(screen.queryByText(fluffy.description)).not.toBeInTheDocument()

    const openButton = screen.getByRole('button', { name: '씨앗 단서 열기' })
    expect(openButton).toHaveClass('gi-pulse')

    await user.click(openButton)

    expect(
      screen.queryByRole('button', { name: '씨앗 단서 열기' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: '이 씨앗의 이동 방식을 고르세요' }),
    ).toBeInTheDocument()
    expect(screen.getByText(fluffy.shapeClues[0])).toBeInTheDocument()
    expect(screen.queryByText(/이동 방식:/)).not.toBeInTheDocument()
    expect(screen.queryByText(fluffy.description)).not.toBeInTheDocument()
  })

  it('reveals mode name and description only after correct match', async () => {
    const user = userEvent.setup()
    render(<SeedCard seed={fluffy} />)

    await user.click(screen.getByRole('button', { name: '씨앗 단서 열기' }))
    await user.click(screen.getByRole('button', { name: '바람' }))

    expect(screen.getByText(/이동 방식:/)).toHaveTextContent('바람')
    expect(screen.getByText(fluffy.description)).toBeInTheDocument()
    expect(screen.getByText(/이 가상 카드에서는/)).toBeInTheDocument()
    expect(
      screen.getByText('모양 단서와 이동 방식이 잘 맞아요.'),
    ).toBeInTheDocument()
  })

  it('keeps mode hidden after wrong pick and shows generic shapeMismatch', async () => {
    const user = userEvent.setup()
    render(<SeedCard seed={fluffy} />)

    await user.click(screen.getByRole('button', { name: '씨앗 단서 열기' }))
    await user.click(screen.getByRole('button', { name: '물' }))

    expect(screen.getByText(feedbackRules.shapeMismatch)).toBeInTheDocument()
    expect(screen.queryByText(/이동 방식:/)).not.toBeInTheDocument()
    expect(screen.queryByText(fluffy.description)).not.toBeInTheDocument()
  })

  it('reveals answer when matched prop is true after clues open', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<SeedCard seed={fluffy} matched={false} />)

    await user.click(screen.getByRole('button', { name: '씨앗 단서 열기' }))
    expect(screen.queryByText(/이동 방식:/)).not.toBeInTheDocument()

    rerender(<SeedCard seed={fluffy} matched />)

    expect(screen.getByText(/이동 방식:/)).toHaveTextContent('바람')
    expect(screen.getByText(fluffy.description)).toBeInTheDocument()
  })
})
