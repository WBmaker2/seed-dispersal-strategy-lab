import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { LabBrandMark } from '../components/LabBrandMark'
import { LabProgress } from '../components/LabProgress'
import { StrategyReport } from '../features/seed-dispersal-strategy-lab/StrategyReport'
import {
  loadReportPayload,
  type StrategyReportPayload,
} from '../features/seed-dispersal-strategy-lab/reportPayload'

export function ReportPage() {
  const [payload, setPayload] = useState<StrategyReportPayload | null>(null)

  useEffect(() => {
    setPayload(loadReportPayload())
  }, [])

  return (
    <main className="lab-shell lab-report">
      <LabBrandMark />
      <LabProgress
        steps={[
          { id: 'catalog', label: '도감' },
          { id: 'mission', label: '미션' },
          { id: 'report', label: '보고서' },
        ]}
        currentStep="report"
      />
      <h1 className="lab-title">전략 보고서</h1>
      {payload ? (
        <StrategyReport payload={payload} />
      ) : (
        <p role="status">
          아직 저장된 전략 결과가 없어요. 미션 5에서 근거 문장을 완성한 뒤 와
          주세요.
        </p>
      )}
      <div className="lab-actions">
        <Link to="/mission/5" className="lab-button lab-button--ghost">
          미션 5로
        </Link>
        <Link to="/" className="lab-button lab-button--ghost">
          시작 화면으로
        </Link>
      </div>
    </main>
  )
}
