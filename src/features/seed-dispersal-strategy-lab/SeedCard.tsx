import { useEffect, useId, useState } from 'react'
import type { DispersalMode, SeedCard as SeedCardData } from '../../types/dispersal'
import { MODE_LABELS, MODE_MARKS } from '../../data/displayLabels'
import { feedbackRules } from '../../data/feedbackRules'

const MODE_OPTIONS: DispersalMode[] = ['wind', 'water', 'animal', 'pod']

export function ModeOptionLabel({ mode }: { mode: DispersalMode }) {
  return (
    <>
      <span className="mode-label__mark" aria-hidden="true">
        {MODE_MARKS[mode]}
      </span>
      {MODE_LABELS[mode]}
    </>
  )
}

type SeedCardProps = {
  seed: SeedCardData
  /** When true (or after a correct pick), reveal mode name + description. */
  matched?: boolean
  /** Pulse only the card that is the learner's current catalog task. */
  pulse?: boolean
  onMatchedChange?: (matched: boolean) => void
  onCluesOpenedChange?: (opened: boolean) => void
}

export function SeedCard({
  seed,
  matched: matchedProp,
  pulse = true,
  onMatchedChange,
  onCluesOpenedChange,
}: SeedCardProps) {
  const [cluesOpen, setCluesOpen] = useState(false)
  const [selectedMode, setSelectedMode] = useState<DispersalMode | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const headingId = useId()
  const internallyMatched = selectedMode === seed.mode
  const matched = matchedProp ?? internallyMatched

  useEffect(() => {
    onCluesOpenedChange?.(cluesOpen)
  }, [cluesOpen, onCluesOpenedChange])

  useEffect(() => {
    onMatchedChange?.(internallyMatched)
  }, [internallyMatched, onMatchedChange])

  function openClues() {
    setCluesOpen(true)
  }

  function pickMode(mode: DispersalMode) {
    setSelectedMode(mode)
    if (mode === seed.mode) {
      setFeedback(null)
    } else {
      setFeedback(feedbackRules.shapeMismatch)
    }
  }

  return (
    <article className="seed-card" aria-labelledby={headingId}>
      <h2 id={headingId} className="seed-card__name">
        {seed.name}
      </h2>

      {cluesOpen ? (
        <ul className="seed-card__clues">
          {seed.shapeClues.map((clue) => (
            <li key={clue}>{clue}</li>
          ))}
        </ul>
      ) : null}

      {!cluesOpen ? (
        <button
          type="button"
          className={`lab-button lab-button--cta${pulse ? ' gi-pulse' : ''}`}
          onClick={openClues}
        >
          씨앗 단서 열기
          <span className="next-step-label" aria-hidden="true">
            다음 단계
          </span>
        </button>
      ) : (
        <div className="seed-card__predict">
          <fieldset className="seed-card__modes">
            <legend>이 씨앗의 이동 방식을 고르세요</legend>
            <div
              className={`seed-card__mode-options${pulse && !selectedMode ? ' gi-pulse' : ''}`}
              role="group"
            >
              {MODE_OPTIONS.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  data-mode={mode}
                  className={
                    selectedMode === mode
                      ? 'lab-button seed-card__mode-btn seed-card__mode-btn--selected'
                      : 'lab-button lab-button--ghost seed-card__mode-btn'
                  }
                  aria-pressed={selectedMode === mode}
                  onClick={() => pickMode(mode)}
                >
                  <ModeOptionLabel mode={mode} />
                </button>
              ))}
            </div>
          </fieldset>

          {feedback ? (
            <p className="seed-card__feedback" role="status">
              {feedback}
            </p>
          ) : null}

          {matched ? (
            <div className="seed-card__revealed">
              <p className="seed-card__mode">
                이동 방식: <strong>{MODE_LABELS[seed.mode]}</strong>
              </p>
              <p className="seed-card__description">{seed.description}</p>
              <p className="seed-card__footnote">
                이 가상 카드에서는 실제 모든 식물을 대표하지 않아요.
              </p>
              <p className="seed-card__match-ok" role="status">
                모양 단서와 이동 방식이 잘 맞아요.
              </p>
            </div>
          ) : null}
        </div>
      )}
    </article>
  )
}
