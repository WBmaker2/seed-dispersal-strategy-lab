import { seedCards } from '../../data/seedCards'
import { describeRun } from '../../lib/accessibilityLabels'
import { distributionLabel } from '../../lib/distributionSummary'
import type { DispersalResult, Distribution, Habitat } from '../../types/dispersal'
import { MODE_LABELS } from './SeedCard'

export const ZONE_LABELS: Record<string, string> = {
  'zone:windPlain': '바람 평원',
  'zone:waterEdge': '물가',
  'zone:downstreamWetland': '하류 습지',
  'zone:animalTrail': '동물 길',
  'zone:podGarden': '꼬투리 화단',
  'zone:offMap': '지도 밖',
}

const HABITAT_HINTS: Record<Habitat, string> = {
  windPlain: '바람 평원 쪽에 떨어지는지 살펴보세요.',
  waterEdge: '물가와 하류 쪽으로 흘러가는지 살펴보세요.',
  animalTrail: '동물 길 주변을 따라가는지 살펴보세요.',
  podGarden: '꼬투리 화단 근처에서 튕기는지 살펴보세요.',
}

const MAP_ZONES = [
  { token: 'zone:windPlain', className: 'dispersal-map__zone--wind' },
  { token: 'zone:waterEdge', className: 'dispersal-map__zone--water' },
  { token: 'zone:downstreamWetland', className: 'dispersal-map__zone--wetland' },
  { token: 'zone:animalTrail', className: 'dispersal-map__zone--trail' },
  { token: 'zone:podGarden', className: 'dispersal-map__zone--pod' },
  { token: 'zone:offMap', className: 'dispersal-map__zone--off' },
] as const

type DispersalMapProps = {
  result: DispersalResult | null
  habitatHint?: Habitat | null
}

/** Schematic seed positions for each distribution shape (viewBox 0 0 100 60). */
function DistributionPath({ distribution }: { distribution: Distribution }) {
  const markerId = `dispersal-arrow-${distribution}`

  return (
    <svg
      className={`dispersal-map__path dispersal-map__path--${distribution}`}
      viewBox="0 0 100 60"
      role="img"
      aria-label={`분포 모양: ${distributionLabel(distribution)}`}
    >
      {/* Start point */}
      <circle className="dispersal-map__start" cx="12" cy="30" r="3.5" />

      {distribution === 'directional' ? (
        <>
          <defs>
            <marker
              id={markerId}
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" className="dispersal-map__arrow-head" />
            </marker>
          </defs>
          <line
            className="dispersal-map__trail-line"
            x1="16"
            y1="30"
            x2="82"
            y2="18"
            markerEnd={`url(#${markerId})`}
          />
          <circle className="dispersal-map__seed" cx="78" cy="19" r="2.8" />
        </>
      ) : null}

      {distribution === 'cluster' ? (
        <>
          <circle className="dispersal-map__seed" cx="22" cy="26" r="2.4" />
          <circle className="dispersal-map__seed" cx="28" cy="32" r="2.4" />
          <circle className="dispersal-map__seed" cx="24" cy="36" r="2.2" />
          <circle className="dispersal-map__seed" cx="30" cy="28" r="2.2" />
        </>
      ) : null}

      {distribution === 'wide' || distribution === 'multiPoint' ? (
        <>
          <circle className="dispersal-map__seed" cx="28" cy="18" r="2.4" />
          <circle className="dispersal-map__seed" cx="48" cy="42" r="2.4" />
          <circle className="dispersal-map__seed" cx="62" cy="16" r="2.4" />
          <circle className="dispersal-map__seed" cx="78" cy="34" r="2.4" />
          <circle className="dispersal-map__seed" cx="40" cy="30" r="2.2" />
        </>
      ) : null}

      {distribution === 'pathway' ? (
        <>
          <path
            className="dispersal-map__trail-line"
            d="M16 30 C 30 18, 45 42, 58 26 S 82 40, 88 28"
            fill="none"
          />
          <circle className="dispersal-map__seed" cx="28" cy="24" r="2.3" />
          <circle className="dispersal-map__seed" cx="42" cy="34" r="2.3" />
          <circle className="dispersal-map__seed" cx="58" cy="26" r="2.3" />
          <circle className="dispersal-map__seed" cx="74" cy="34" r="2.3" />
          <circle className="dispersal-map__seed" cx="88" cy="28" r="2.3" />
        </>
      ) : null}
    </svg>
  )
}

export function DispersalMap({ result, habitatHint }: DispersalMapProps) {
  const landing = new Set(result?.landingZones ?? [])
  const hint =
    habitatHint != null ? HABITAT_HINTS[habitatHint] : null
  const seed = result
    ? seedCards.find((card) => card.id === result.seedId)
    : null
  const runDescription =
    result && seed
      ? describeRun(seed.name, `${MODE_LABELS[seed.mode]} 이동`, result)
      : null

  return (
    <section className="dispersal-map" aria-label="씨앗 이동 지도">
      <div className="dispersal-map__grid" role="img" aria-label="모식 지대 지도">
        {MAP_ZONES.map(({ token, className }) => {
          const active = landing.has(token)
          return (
            <div
              key={token}
              className={[
                'dispersal-map__zone',
                className,
                active ? 'dispersal-map__zone--active' : '',
                active && result ? 'dispersal-map__zone--landed' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              data-zone={token}
            >
              <span className="dispersal-map__zone-label">
                {ZONE_LABELS[token] ?? token}
              </span>
            </div>
          )
        })}
      </div>

      {result ? (
        <div className="dispersal-map__path-panel">
          <DistributionPath distribution={result.distribution} />
        </div>
      ) : null}

      {result ? (
        <div
          className="dispersal-map__stats"
          role="status"
          aria-live="polite"
          aria-label={runDescription ?? undefined}
        >
          <p>
            평균 {result.meanDistanceUnits}칸 · 최대 {result.maxDistanceUnits}칸
          </p>
          <p>분포: {distributionLabel(result.distribution)}</p>
        </div>
      ) : (
        <p className="dispersal-map__empty" role="status">
          실행하면 씨앗이 떨어진 지대가 밝아져요.
        </p>
      )}

      {hint ? <p className="dispersal-map__hint">{hint}</p> : null}
    </section>
  )
}
