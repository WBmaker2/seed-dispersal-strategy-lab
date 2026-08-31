import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { MissionPage } from './MissionPage'

describe('MissionPage', () => {
  it('keeps the next mission locked until two different runs are compared', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/mission/1']}>
        <Routes>
          <Route path="/mission/:id" element={<MissionPage />} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: '씨앗 단서 보기' }))
    await user.click(screen.getByRole('button', { name: '단서를 확인했어요' }))
    await user.click(screen.getByRole('button', { name: '바람' }))
    await user.click(screen.getByRole('button', { name: '조건 정하기로' }))
    await user.click(screen.getByRole('button', { name: '이동 조건 정하기' }))
    await user.click(screen.getByRole('button', { name: '씨앗 이동 실행' }))

    expect(
      screen.queryByRole('link', { name: /미션 2으로/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText(/한 번 더 실행하면 두 결과를 비교/),
    ).toBeInTheDocument()

    await user.click(
      within(
        screen.getByRole('group', { name: '바람 세기 선택' }),
      ).getByRole('button', { name: '강함' }),
    )
    await user.click(screen.getByRole('button', { name: /다시 실행해 비교/ }))

    expect(
      screen.getByRole('link', { name: /미션 2으로/ }),
    ).toHaveAttribute('href', '/mission/2')
  })

  it('shows the strategy goal in learner language and exposes the evidence step', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/mission/5']}>
        <Routes>
          <Route path="/mission/:id" element={<MissionPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText('하류 습지에 도달')).toBeInTheDocument()
    expect(screen.queryByText('goal:reachDownstreamWetland')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '목표 확인했어요' }))
    await user.click(screen.getByRole('button', { name: '물주머니 씨앗' }))
    await user.click(screen.getByRole('button', { name: '물' }))
    await user.click(screen.getByRole('button', { name: '고정 결과 보기' }))
    await user.click(screen.getByRole('button', { name: '근거 적기로' }))

    expect(screen.getByRole('region', { name: '근거 문장 조립' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '근거 작성 완료' })).toBeDisabled()
  })
})
