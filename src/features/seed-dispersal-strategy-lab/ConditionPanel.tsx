import type {
  DispersalCondition,
  DispersalMission,
} from '../../types/dispersal'
import {
  CONDITION_KEY_LABELS,
  CONDITION_VALUE_LABELS,
  VARIABLE_OPTIONS,
  CONDITION_ORDER,
} from '../../data/displayLabels'

function formatValue<K extends keyof DispersalCondition>(
  key: K,
  value: DispersalCondition[K],
): string {
  return CONDITION_VALUE_LABELS[key][value]
}

type ConditionPanelProps = {
  mission: Extract<DispersalMission, { kind: 'dispersal' }>
  condition: DispersalCondition
  onChangeVariable: <K extends keyof DispersalCondition>(
    key: K,
    value: DispersalCondition[K],
  ) => void
  feedback?: string | null
}

export function ConditionPanel({
  mission,
  condition,
  onChangeVariable,
  feedback,
}: ConditionPanelProps) {
  const { variableKey } = mission
  const choices = VARIABLE_OPTIONS[variableKey] ?? []

  return (
    <section className="condition-panel" aria-label="이동 조건">
      <ul className="condition-panel__list">
        {CONDITION_ORDER.map((key) => {
          const locked = key !== variableKey
          const label = CONDITION_KEY_LABELS[key]
          const valueText = formatValue(key, condition[key])

          if (locked) {
            return (
              <li key={key} className="condition-panel__row condition-panel__row--locked">
                <span className="condition-panel__lock" aria-label="잠금">
                  잠금
                </span>
                <span className="condition-panel__key">{label}</span>
                <span className="condition-panel__value" data-testid={`locked-${key}`}>
                  {valueText}
                </span>
              </li>
            )
          }

          return (
            <li key={key} className="condition-panel__row condition-panel__row--variable">
              <span className="condition-panel__key">{label}</span>
              <div
                className="condition-panel__segments"
                role="group"
                aria-label={`${label} 선택`}
              >
                {choices.map((option) => {
                  const selected = condition[variableKey] === option
                  return (
                    <button
                      key={String(option)}
                      type="button"
                      className={
                        selected
                          ? 'lab-button condition-panel__segment condition-panel__segment--selected'
                          : 'lab-button lab-button--ghost condition-panel__segment'
                      }
                      aria-pressed={selected}
                      onClick={() =>
                        onChangeVariable(
                          variableKey,
                          option as DispersalCondition[typeof variableKey],
                        )
                      }
                    >
                      {formatValue(
                        variableKey,
                        option as DispersalCondition[typeof variableKey],
                      )}
                    </button>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ul>

      {feedback ? (
        <p className="condition-panel__feedback" role="status">
          {feedback}
        </p>
      ) : null}
    </section>
  )
}
