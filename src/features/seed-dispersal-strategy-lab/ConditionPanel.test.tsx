import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConditionPanel } from './ConditionPanel'
import { dispersalMissions } from '../../data/dispersalMissions'
import { DEFAULT_CONDITION } from './useDispersalState'
import { mergeCondition } from '../../lib/dispersalEngine'

const mission1 = dispersalMissions.find(
  (m) => m.id === '1' && m.kind === 'dispersal',
)! as Extract<(typeof dispersalMissions)[number], { kind: 'dispersal' }>

describe('ConditionPanel', () => {
  it('shows locked controls as read-only and does not expose inputs for them', () => {
    const onChange = vi.fn()
    const condition = mergeCondition(mission1.fixedConditions, DEFAULT_CONDITION)

    render(
      <ConditionPanel
        mission={mission1}
        condition={condition}
        onChangeVariable={onChange}
      />,
    )

    expect(screen.getByTestId('locked-windDirection')).toHaveTextContent('오른쪽')
    expect(screen.getByTestId('locked-waterFlow')).toHaveTextContent('없음')
    expect(screen.getAllByText('잠금').length).toBeGreaterThanOrEqual(1)

    // Locked rows must not be editable inputs
    expect(
      screen.queryByRole('group', { name: '바람 방향 선택' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('group', { name: '물 흐름 선택' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()

    expect(onChange).not.toHaveBeenCalled()
  })

  it('exposes variableKey as segmented buttons that call onChangeVariable', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const condition = mergeCondition(mission1.fixedConditions, DEFAULT_CONDITION)

    render(
      <ConditionPanel
        mission={mission1}
        condition={condition}
        onChangeVariable={onChange}
      />,
    )

    const group = screen.getByRole('group', { name: '바람 세기 선택' })
    expect(group).toBeInTheDocument()

    const strong = screen.getByRole('button', { name: '강함' })
    expect(strong).toHaveAttribute('aria-pressed', 'false')

    await user.click(strong)
    expect(onChange).toHaveBeenCalledWith('windStrength', 'strong')
  })
})
