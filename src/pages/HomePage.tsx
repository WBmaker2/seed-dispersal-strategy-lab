import { Link } from 'react-router-dom'
import { LabBrandMark } from '../components/LabBrandMark'
import { UpdateLogButton } from '../components/UpdateLogButton'

const CONCEPT =
  '씨앗은 부모 식물에서 떨어져 다른 곳으로 이동해요. 새로운 곳에서 자랄 기회가 생길 수 있어요.'

export function HomePage() {
  return (
    <main className="lab-shell">
      <LabBrandMark />
      <h1 className="lab-title">씨앗 이동 전략실</h1>
      <p className="lab-concept">{CONCEPT}</p>
      <p className="lab-intro">
        이곳은 씨앗 이동을 가상으로 시험하는 연구실이에요. 씨앗 모양을 보고
        바람·물·동물·꼬투리의 이동을 비교해 봐요.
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
          <p>얼마나 멀리 갔는지와 씨앗이 모인 모양을 함께 살펴봐요.</p>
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
