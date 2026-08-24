import { useId, useState } from 'react'
import type { SeedCard } from '../../types/dispersal'

type SeedCluePanelProps = {
  seed: SeedCard
  onContinue: () => void
}

export function SeedCluePanel({ seed, onContinue }: SeedCluePanelProps) {
  const [cluesOpen, setCluesOpen] = useState(false)
  const headingId = useId()

  return (
    <section className="seed-clue-panel" aria-labelledby={headingId}>
      <p className="seed-clue-panel__eyebrow">관찰할 씨앗</p>
      <h2 id={headingId} className="seed-clue-panel__name">
        {seed.name}
      </h2>

      {!cluesOpen ? (
        <button
          type="button"
          className="lab-button lab-button--cta gi-pulse"
          onClick={() => setCluesOpen(true)}
        >
          씨앗 단서 보기
          <span className="next-step-label" aria-hidden="true">
            관찰 시작
          </span>
        </button>
      ) : (
        <div className="seed-clue-panel__opened">
          <p className="seed-clue-panel__hint">
            단서를 살펴보고 씨앗이 어떻게 이동할지 생각해 보세요.
          </p>
          <ul className="seed-clue-panel__list">
            {seed.shapeClues.map((clue) => (
              <li key={clue}>{clue}</li>
            ))}
          </ul>
          <button
            type="button"
            className="lab-button lab-button--cta gi-pulse"
            onClick={onContinue}
          >
            단서를 확인했어요
            <span className="next-step-label" aria-hidden="true">
              다음 단계
            </span>
          </button>
        </div>
      )}
    </section>
  )
}
