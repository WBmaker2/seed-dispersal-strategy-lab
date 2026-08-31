import { useEffect, useMemo, useState } from 'react'
import type {
  DispersalCondition,
  DispersalMode,
  DispersalResult,
  SeedCard,
} from '../../types/dispersal'
import { MODE_LABELS } from '../../data/displayLabels'
import { DISTRIBUTION_LABELS } from '../../lib/distributionSummary'
import {
  buildEvidenceSentences,
  type EvidenceSelections,
} from '../../lib/evidenceSentences'
import { formatConditionSummary } from './reportPayload'

const SHAPE_OPTIONS = [
  '가볍고 솜털처럼 부드러운',
  '공기 주머니가 있는',
  '갈고리가 달린',
  '탄력 있는 꼬투리 안의',
]

const EXPECTED_SHAPE_BY_MODE: Record<DispersalMode, string> = {
  wind: '가볍고 솜털처럼 부드러운',
  water: '공기 주머니가 있는',
  animal: '갈고리가 달린',
  pod: '탄력 있는 꼬투리 안의',
}

const COMPARISON_OPTIONS = [
  '거리는 얼마나 갔는지, 분포는 어떻게 모였는지를 나타내는 기준이기',
  '이동 거리가 길면 언제나 넓게 퍼지는 결과이기',
]

type BlankSelectProps = {
  label: string
  value: string
  options: string[]
  onChange: (next: string) => void
}

function BlankSelect({
  label,
  value,
  options,
  onChange,
}: BlankSelectProps) {
  return (
    <select
      className="evidence-builder__select"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">선택</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

type EvidenceSentenceBuilderProps = {
  seed: SeedCard
  mode: DispersalMode
  condition: DispersalCondition
  result: DispersalResult
  onChange: (sentences: string[], ready: boolean) => void
}

export function EvidenceSentenceBuilder({
  seed,
  mode,
  condition,
  result,
  onChange,
}: EvidenceSentenceBuilderProps) {
  const expected = useMemo(() => {
    const conditionSummary = formatConditionSummary(condition)
    return {
      shape: EXPECTED_SHAPE_BY_MODE[mode],
      mode: MODE_LABELS[mode],
      condition: conditionSummary,
      distance: `${result.meanDistanceUnits}칸`,
      distribution: DISTRIBUTION_LABELS[result.distribution],
      seed: seed.name.replace(/\s*씨앗$/, ''),
      condition2: conditionSummary,
      comparison: COMPARISON_OPTIONS[0],
    }
  }, [condition, mode, result, seed])

  const shapeOptions = useMemo(() => {
    const fromSeed = seed.shapeClues.map((clue) => clue.replace(/요$/, ''))
    return [...new Set([...SHAPE_OPTIONS, ...fromSeed, expected.shape])]
  }, [expected.shape, seed])
  const modeOptions = useMemo(() => Object.values(MODE_LABELS), [])
  const conditionOptions = useMemo(() => [expected.condition], [expected.condition])
  const distanceOptions = useMemo(
    () => [...new Set([expected.distance, `${result.maxDistanceUnits}칸`])],
    [expected.distance, result.maxDistanceUnits],
  )
  const distributionOptions = useMemo(
    () => Object.values(DISTRIBUTION_LABELS),
    [],
  )
  const seedNameOptions = useMemo(() => [expected.seed], [expected.seed])
  const comparisonOptions = useMemo(() => COMPARISON_OPTIONS, [])

  const [shape, setShape] = useState('')
  const [modeBlank, setModeBlank] = useState('')
  const [conditionBlank, setConditionBlank] = useState('')
  const [distance, setDistance] = useState('')
  const [distribution, setDistribution] = useState('')
  const [seedBlank, setSeedBlank] = useState('')
  const [conditionBlank2, setConditionBlank2] = useState('')
  const [comparison, setComparison] = useState('')

  const selections: EvidenceSelections = useMemo(
    () => ({
      shape,
      mode: modeBlank,
      condition: conditionBlank,
      distance,
      distribution,
      seed: seedBlank,
      condition2: conditionBlank2,
      comparison,
    }),
    [
      comparison,
      conditionBlank,
      conditionBlank2,
      distance,
      distribution,
      modeBlank,
      seedBlank,
      shape,
    ],
  )

  const draft = useMemo(
    () => buildEvidenceSentences({ selections, expected }),
    [expected, selections],
  )

  useEffect(() => {
    onChange(draft.sentences, draft.ready)
  }, [draft, onChange])

  return (
    <section className="evidence-builder" aria-label="근거 문장 조립">
      <p className="evidence-builder__hint">
        빈칸을 모두 골라 관찰 결과에 맞는 근거 문장 네 개를 완성해 보세요.
      </p>

      <p className="evidence-builder__sentence">
        이 씨앗은{' '}
        <BlankSelect
          label="모양"
          value={shape}
          options={shapeOptions}
          onChange={setShape}
        />{' '}
        모양이라{' '}
        <BlankSelect
          label="이동 방식"
          value={modeBlank}
          options={modeOptions}
          onChange={setModeBlank}
        />{' '}
        방식으로 이동할 수 있습니다.
      </p>

      <p className="evidence-builder__sentence">
        <BlankSelect
          label="조건"
          value={conditionBlank}
          options={conditionOptions}
          onChange={setConditionBlank}
        />{' '}
        조건에서 평균 이동 거리가{' '}
        <BlankSelect
          label="평균 거리"
          value={distance}
          options={distanceOptions}
          onChange={setDistance}
        />
        이고, 씨앗은{' '}
        <BlankSelect
          label="분포 모양"
          value={distribution}
          options={distributionOptions}
          onChange={setDistribution}
        />{' '}
        모양으로 퍼졌습니다.
      </p>

      <p className="evidence-builder__sentence">
        가장 멀리 간 조건과 가장 넓게 퍼진 조건은{' '}
        <BlankSelect
          label="거리와 분포가 다른 이유"
          value={comparison}
          options={comparisonOptions}
          onChange={setComparison}
        />{' '}
        때문에 다를 수 있습니다.
      </p>

      <p className="evidence-builder__sentence">
        이 결과는{' '}
        <BlankSelect
          label="씨앗 이름"
          value={seedBlank}
          options={seedNameOptions}
          onChange={setSeedBlank}
        />{' '}
        가상 씨앗과{' '}
        <BlankSelect
          label="관찰 조건"
          value={conditionBlank2}
          options={conditionOptions}
          onChange={setConditionBlank2}
        />{' '}
        조건에서 관찰한 결과입니다.
      </p>

      <p className="evidence-builder__status" role="status">
        {draft.message ?? '근거 문장 네 개를 완성했어요.'}
      </p>
    </section>
  )
}
