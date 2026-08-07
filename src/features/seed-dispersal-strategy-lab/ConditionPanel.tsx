import type {
  DispersalCondition,
  DispersalMission,
} from '../../types/dispersal'

export const CONDITION_KEY_LABELS: Record<keyof DispersalCondition, string> = {
  windStrength: '바람 세기',
  windDirection: '바람 방향',
  waterFlow: '물 흐름',
  animalPath: '동물 길',
  podElasticity: '꼬투리 탄성',
  obstacleLevel: '장애물',
}

export const CONDITION_VALUE_LABELS: {
  [K in keyof DispersalCondition]: Record<DispersalCondition[K], string>
} = {
  windStrength: { none: '없음', gentle: '약함', strong: '강함' },
  windDirection: { left: '왼쪽', right: '오른쪽', upwind: '맞바람' },
  waterFlow: { none: '없음', slow: '느림', fast: '빠름' },
  animalPath: { short: '짧음', medium: '보통', long: '김' },
  podElasticity: { low: '낮음', medium: '보통', high: '높음' },
  obstacleLevel: { none: '없음', some: '있음' },
}

/** UI-reachable values for each dispersal mission variableKey. */
export const VARIABLE_OPTIONS: {
  [K in keyof DispersalCondition]?: DispersalCondition[K][]
} = {
  windStrength: ['gentle', 'strong'],
  waterFlow: ['slow', 'fast'],
  animalPath: ['short', 'medium', 'long'],
  podElasticity: ['low', 'medium', 'high'],
}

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
