import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { NotFoundPage } from './NotFoundPage'

describe('NotFoundPage', () => {
  it('gives a learner a recovery path for an unknown address', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: '페이지를 찾을 수 없어요' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '시작 화면으로' })).toHaveAttribute(
      'href',
      '/',
    )
    expect(screen.getByRole('link', { name: '씨앗 도감으로' })).toHaveAttribute(
      'href',
      '/catalog',
    )
  })
})
