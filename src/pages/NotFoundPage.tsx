import { Link } from 'react-router-dom'
import { LabBrandMark } from '../components/LabBrandMark'

export function NotFoundPage() {
  return (
    <main className="lab-shell lab-not-found">
      <LabBrandMark />
      <h1 className="lab-title">페이지를 찾을 수 없어요</h1>
      <p className="lab-intro">
        주소가 바뀌었거나 아직 준비되지 않은 화면이에요. 아래에서 다시 시작해
        보세요.
      </p>
      <div className="lab-actions">
        <Link to="/" className="lab-button lab-button--cta gi-pulse">
          시작 화면으로
        </Link>
        <Link to="/catalog" className="lab-button lab-button--ghost">
          씨앗 도감으로
        </Link>
      </div>
    </main>
  )
}
