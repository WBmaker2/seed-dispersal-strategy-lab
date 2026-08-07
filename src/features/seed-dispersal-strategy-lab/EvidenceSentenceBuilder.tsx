import { useEffect, useMemo, useState } from 'react'
import type {
  DispersalCondition,
  DispersalMode,
  DispersalResult,
  SeedCard,
} from '../../types/dispersal'
import { DISTRIBUTION_LABELS } from '../../lib/distributionSummary'
import { MODE_LABELS } from './SeedCard'
import { formatConditionSummary } from './reportPayload'

const SHAPE_OPTIONS = [
  '가볍고 솜털처럼 부드러운',
  '공기 주머니가 있는',
  '갈고리가 달린',
  '탄력 있는 꼬투리 안의',
]

type EvidenceSentenceBuilderProps = {
  seed: SeedCard
  mode: DispersalMode
  condition: DispersalCondition
  result: DispersalResult
  onChange: (sentences: string[], ready: boolean) => void
}

function BlankSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (next: string) => void
}) {
  return (
    <select
      className="evidence-builder__select"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">선택</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  )
}

export function EvidenceSentenceBuilder({
  seed,
  mode,
  condition,
  result,
  onChange,
}: EvidenceSentenceBuilderProps) {
  const shapeOptions = useMemo(() => {
    const fromSeed = seed.shapeClues.map((c) => c.replace(/요$/, ''))
    return [...new Set([...SHAPE_OPTIONS, ...fromSeed])]
  }, [seed])

  const modeOptions = useMemo(() => Object.values(MODE_LABELS), [])
  const conditionOptions = useMemo(
    () => [formatConditionSummary(condition), `물 흐름 ${condition.waterFlow === 'fast' ? '빠름' : '느림'}`],
    [condition],
  )
  const distanceOptions = useMemo(
    () => [
      `${result.meanDistanceUnits}칸`,
      `${result.maxDistanceUnits}칸`,
    ],
    [result],
  )
  const distributionOptions = useMemo(
    () => Object.values(DISTRIBUTION_LABELS),
    [],
  )
  const seedNameOptions = useMemo(() => {
    const short = seed.name.replace(/\s*씨앗$/, '')
    return [...new Set([short, '이', seed.name])]
  }, [seed])

  const [shape, setShape] = useState('')
  const [modeBlank, setModeBlank] = useState(MODE_LABELS[mode])
  const [condBlank, setCondBlank] = useState(conditionOptions[0] ?? '')
  const [distance, setDistance] = useState(distanceOptions[0] ?? '')
  const [distribution, setDistribution] = useState(
    DISTRIBUTION_LABELS[result.distribution],
  )
  const [seedBlank, setSeedBlank] = useState(seed.name.replace(/\s*씨앗$/, ''))
  const [condBlank2, setCondBlank2] = useState(conditionOptions[0] ?? '')

  useEffect(() => {
    const s1 =
      shape && modeBlank
        ? `이 씨앗은 ${shape} 모양이라 ${modeBlank} 방식으로 이동할 수 있습니다.`
        : null
    const s2 =
      condBlank && distance && distribution
        ? `${condBlank} 조건에서 평균 이동 거리가 ${distance}이고, 씨앗은 ${distribution} 모양으로 퍼졌습니다.`
        : null
    const s3 =
      seedBlank && condBlank2
        ? `이 결과는 ${seedBlank} 가상 씨앗과 ${condBlank2} 조건에서 관찰한 결과입니다.`
        : null

    const sentences = [s1, s2, s3].filter((s): s is string => Boolean(s))
    const ready = sentences.length === 3
    onChange(sentences, ready)
  }, [
    shape,
    modeBlank,
    condBlank,
    distance,
    distribution,
    seedBlank,
    condBlank2,
    onChange,
  ])

  return (
    <section className="evidence-builder" aria-label="근거 문장 조립">
      <p className="evidence-builder__hint">빈칸을 골라 근거 문장을 완성해 보세요.</p>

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
          value={condBlank}
          options={conditionOptions}
          onChange={setCondBlank}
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
          value={condBlank2}
          options={conditionOptions}
          onChange={setCondBlank2}
        />{' '}
        조건에서 관찰한 결과입니다.
      </p>
    </section>
  )
}
