import type { DispersalResult } from '../../types/dispersal'
import { ZONE_LABELS } from '../../data/displayLabels'
import {
  distanceNotWideReminder,
  distributionLabel,
  shouldShowDistanceNotWideReminder,
} from '../../lib/distributionSummary'

export type LabeledRun = {
  label: string
  result: DispersalResult
}

type ResultComparisonProps = {
  runs: DispersalResult[] | LabeledRun[]
}

function normalizeRuns(
  runs: DispersalResult[] | LabeledRun[],
): LabeledRun[] {
  return runs.map((item, index) => {
    if ('result' in item && item.result) {
      return item as LabeledRun
    }
    return {
      label: `실행 ${index + 1}`,
      result: item as DispersalResult,
    }
  })
}

function formatZones(zones: string[]): string {
  return zones.map((z) => ZONE_LABELS[z] ?? z).join(', ')
}

export function ResultComparison({ runs }: ResultComparisonProps) {
  const labeled = normalizeRuns(runs)
  const showReminder = shouldShowDistanceNotWideReminder(
    labeled.map(({ result }) => result),
  )
  const multi = labeled.length >= 2

  if (labeled.length === 0) {
    return (
      <section className="result-comparison" aria-label="결과 비교">
        <p role="status">아직 비교할 실행 결과가 없어요.</p>
      </section>
    )
  }

  return (
    <section
      className={
        multi
          ? 'result-comparison result-comparison--multi'
          : 'result-comparison'
      }
      aria-label="결과 비교"
    >
      <div className="result-comparison__scroll">
        <table className="result-comparison__table">
          <caption className="sr-only">실행별 거리·분포·도착한 곳</caption>
          <thead>
            <tr>
              <th scope="col">실행</th>
              <th scope="col">평균</th>
              <th scope="col">최대</th>
              <th scope="col">분포</th>
              <th scope="col">도착한 곳</th>
            </tr>
          </thead>
          <tbody>
            {labeled.map(({ label, result }) => (
              <tr key={`${label}-${result.conditionKey}`}>
                <th scope="row">{label}</th>
                <td>{result.meanDistanceUnits}칸</td>
                <td>{result.maxDistanceUnits}칸</td>
                <td>{distributionLabel(result.distribution)}</td>
                <td>{formatZones(result.landingZones)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showReminder ? (
        <p className="result-comparison__tip" role="note">
          {distanceNotWideReminder()}
        </p>
      ) : null}
    </section>
  )
}
