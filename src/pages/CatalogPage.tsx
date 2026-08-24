import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { LabBrandMark } from '../components/LabBrandMark'
import { LabProgress } from '../components/LabProgress'
import { seedCards } from '../data/seedCards'
import { SeedCard } from '../features/seed-dispersal-strategy-lab/SeedCard'

const CATALOG_PROGRESS_STEPS = [
  { id: 'catalog', label: '도감' },
  { id: 'mission', label: '미션' },
  { id: 'report', label: '보고서' },
] as const

export function CatalogPage() {
  const [opened, setOpened] = useState<Record<string, boolean>>({})
  const [matched, setMatched] = useState<Record<string, boolean>>({})

  const handleOpened = useCallback((seedId: string, value: boolean) => {
    setOpened((prev) =>
      prev[seedId] === value ? prev : { ...prev, [seedId]: value },
    )
  }, [])

  const handleMatched = useCallback((seedId: string, value: boolean) => {
    setMatched((prev) =>
      prev[seedId] === value ? prev : { ...prev, [seedId]: value },
    )
  }, [])

  const allReady = seedCards.every(
    (seed) => opened[seed.id] && matched[seed.id],
  )
  const nextSeedId = seedCards.find((seed) => !matched[seed.id])?.id

  return (
    <main className="lab-shell lab-catalog">
      <LabBrandMark />
      <LabProgress steps={CATALOG_PROGRESS_STEPS} currentStep="catalog" />
      <h1 className="lab-title">씨앗 이동 방식 도감</h1>
      <p className="lab-intro">
        모양 단서를 살펴본 뒤 이동 방식을 연결해 보세요. 네 장의 카드를 모두
        맞추면 첫 번째 미션으로 갈 수 있어요.
      </p>

      <div className="lab-catalog__cards">
        {seedCards.map((seed) => (
          <SeedCard
            key={seed.id}
            seed={seed}
            pulse={seed.id === nextSeedId}
            onCluesOpenedChange={(value) => handleOpened(seed.id, value)}
            onMatchedChange={(value) => handleMatched(seed.id, value)}
          />
        ))}
      </div>

      <div className="lab-actions lab-catalog__actions">
        {allReady ? (
          <Link to="/mission/1" className="lab-button lab-button--cta gi-pulse">
            미션 1으로 가기
            <span className="next-step-label" aria-hidden="true">
              다음 단계
            </span>
          </Link>
        ) : (
          <button
            type="button"
            className="lab-button lab-button--ghost"
            disabled
            aria-disabled="true"
          >
            모든 카드를 맞추면 미션 1으로 갈 수 있어요
          </button>
        )}
        <Link to="/" className="lab-button lab-button--ghost">
          시작 화면으로
        </Link>
      </div>
    </main>
  )
}
