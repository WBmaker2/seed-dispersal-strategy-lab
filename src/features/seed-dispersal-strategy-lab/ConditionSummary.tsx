import type { DispersalCondition } from '../../types/dispersal'
import {
  CONDITION_KEY_LABELS,
  CONDITION_VALUE_LABELS,
} from './ConditionPanel'

const CONDITION_ORDER: (keyof DispersalCondition)[] = [
  'windStrength',
  'windDirection',
  'waterFlow',
  'animalPath',
  'podElasticity',
  'obstacleLevel',
]

function formatValue<K extends keyof DispersalCondition>(
  key: K,
  value: DispersalCondition[K],
): string {
  return CONDITION_VALUE_LABELS[key][value]
}

type ConditionSummaryProps = {
  condition: DispersalCondition
}

export function ConditionSummary({ condition }: ConditionSummaryProps) {
  return (
    <aside className="condition-summary" aria-label="현재 조건">
      <p className="condition-summary__title">현재 조건</p>
      <ul className="condition-summary__list">
        {CONDITION_ORDER.map((key) => (
          <li key={key} className="condition-summary__item">
            <span className="condition-summary__key">
              {CONDITION_KEY_LABELS[key]}
            </span>
            <span className="condition-summary__value">
              {formatValue(key, condition[key])}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
