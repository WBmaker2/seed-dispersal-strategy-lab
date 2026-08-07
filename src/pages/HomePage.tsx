import { Link } from 'react-router-dom'
import { UpdateLogButton } from '../components/UpdateLogButton'

const CONCEPT =
  '씨앗이 부모 식물에서 다른 곳으로 이동하면 새로운 장소에서 자랄 기회가 생길 수 있습니다.'

export function HomePage() {
  return (
    <main className="lab-shell">
      <h1 className="lab-title">씨앗 이동 전략실</h1>
      <p className="lab-concept">{CONCEPT}</p>
      <p className="lab-intro">
        여기는 네 계절 씨앗 연구소의 가상 전략실입니다. 씨앗 모양을 관찰하고,
        바람·물·동물·탄성 꼬투리 이동을 비교하며 새로운 장소에 닿는 전략을
        생각해 봅니다.
      </p>
      <div className="lab-actions">
        <Link
          to="/catalog"
          className="lab-button lab-button--cta gi-pulse"
        >
          씨앗 도감 열기
          <span className="next-step-label" aria-hidden="true">
            다음 단계
          </span>
        </Link>
        <UpdateLogButton />
      </div>
    </main>
  )
}
