import { Link } from 'react-router-dom'
import { LabBrandMark } from '../components/LabBrandMark'
import { UpdateLogButton } from '../components/UpdateLogButton'

const CONCEPT =
  '씨앗이 부모 식물에서 다른 곳으로 이동하면 새로운 장소에서 자랄 기회가 생길 수 있습니다.'

export function HomePage() {
  return (
    <main className="lab-shell">
      <LabBrandMark />
      <h1 className="lab-title">씨앗 이동 전략실</h1>
      <p className="lab-concept">{CONCEPT}</p>
      <p className="lab-intro">
        여기는 네 계절 씨앗 연구소의 가상 전략실입니다. 씨앗 모양을 관찰하고,
        바람·물·동물·탄성 꼬투리 이동을 비교하며 새로운 장소에 닿는 전략을
        생각해 봅니다.
      </p>
      <section className="lab-home__hero" aria-label="오늘의 연구 질문">
        <div className="lab-home__visual" aria-hidden="true">
          <span className="lab-home__stem" />
          <span className="lab-home__leaf lab-home__leaf--left" />
          <span className="lab-home__leaf lab-home__leaf--right" />
          <span className="lab-home__seed" />
        </div>
        <div className="lab-home__question">
          <p className="lab-home__eyebrow">오늘의 연구 질문</p>
          <h2>가장 멀리 간 씨앗이 가장 넓게 퍼졌을까요?</h2>
          <p>거리와 분포 모양을 함께 관찰하면 씨앗의 전략이 더 잘 보여요.</p>
        </div>
      </section>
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
