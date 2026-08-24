import { afterEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App GitHub Pages routes', () => {
  afterEach(() => {
    window.location.hash = ''
  })

  it('opens the catalog from a hash route', async () => {
    window.location.hash = '#/catalog'

    render(<App />)

    expect(
      await screen.findByRole('heading', { name: '씨앗 이동 방식 도감' }),
    ).toBeInTheDocument()
  })

  it('shows a recovery page for an unknown hash route', async () => {
    window.location.hash = '#/missing'

    render(<App />)

    expect(
      await screen.findByRole('heading', { name: '페이지를 찾을 수 없어요' }),
    ).toBeInTheDocument()
  })
})
