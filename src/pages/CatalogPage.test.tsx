import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { CatalogPage } from './CatalogPage'
import { seedCards } from '../data/seedCards'
import { MODE_LABELS } from '../features/seed-dispersal-strategy-lab/SeedCard'

describe('CatalogPage', () => {
  it('keeps mission link locked until all cards are matched', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <CatalogPage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('button', {
        name: '모든 카드를 맞추면 미션 1으로 갈 수 있어요',
      }),
    ).toBeDisabled()
    expect(
      screen.queryByRole('link', { name: /미션 1으로 가기/ }),
    ).not.toBeInTheDocument()

    for (const seed of seedCards) {
      const card = screen.getByRole('heading', { name: seed.name }).closest(
        'article',
      )!
      await user.click(
        card.querySelector('button') as HTMLButtonElement,
      )
      await user.click(
        within(card).getByRole('button', { name: MODE_LABELS[seed.mode] }),
      )
    }

    expect(
      screen.getByRole('link', { name: /미션 1으로 가기/ }),
    ).toHaveAttribute('href', '/mission/1')
  })
})
