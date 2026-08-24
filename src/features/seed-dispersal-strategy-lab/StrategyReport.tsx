import { useState } from 'react'
import { MODE_LABELS } from '../../data/displayLabels'
import { distributionLabel } from '../../lib/distributionSummary'
import {
  formatConditionSummary,
  formatReportText,
  formatZones,
  saveReportPayload,
  type StrategyReportPayload,
} from './reportPayload'

type StrategyReportProps = {
  payload: StrategyReportPayload
  /** Persist note edits back to sessionStorage when true (default). */
  persistNote?: boolean
}

function copyWithTextarea(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  return copied
}

export function StrategyReport({
  payload,
  persistNote = true,
}: StrategyReportProps) {
  const [note, setNote] = useState(payload.note)
  const [copyStatus, setCopyStatus] = useState<string | null>(null)

  const livePayload: StrategyReportPayload = { ...payload, note }

  function handleNoteChange(value: string) {
    setNote(value)
    if (persistNote) {
      saveReportPayload({ ...payload, note: value })
    }
  }

  async function handleCopy() {
    const text = formatReportText(livePayload)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else if (!copyWithTextarea(text)) {
        throw new Error('clipboard unavailable')
      }
      setCopyStatus('보고서 내용을 복사했어요.')
    } catch {
      try {
        if (!copyWithTextarea(text)) throw new Error('fallback failed')
        setCopyStatus('보고서 내용을 복사했어요.')
      } catch {
        setCopyStatus('복사에 실패했어요. 다시 시도해 주세요.')
      }
    }
  }

  return (
    <section className="strategy-report" aria-label="전략 보고서">
      <dl className="strategy-report__facts">
        <div>
          <dt>목표</dt>
          <dd>{payload.strategyGoalLabel}</dd>
        </div>
        <div>
          <dt>씨앗</dt>
          <dd>{payload.seedName}</dd>
        </div>
        <div>
          <dt>이동 방식</dt>
          <dd>{MODE_LABELS[payload.mode]}</dd>
        </div>
        <div>
          <dt>조건</dt>
          <dd>{formatConditionSummary(payload.condition)}</dd>
        </div>
        <div>
          <dt>평균 / 최대</dt>
          <dd>
            {payload.result.meanDistanceUnits}칸 /{' '}
            {payload.result.maxDistanceUnits}칸
          </dd>
        </div>
        <div>
          <dt>분포</dt>
          <dd>{distributionLabel(payload.result.distribution)}</dd>
        </div>
        <div>
          <dt>도착 지대</dt>
          <dd>{formatZones(payload.result.landingZones)}</dd>
        </div>
      </dl>

      <div className="strategy-report__sentences">
        <h2 className="strategy-report__subheading">근거 문장</h2>
        {payload.sentences.length > 0 ? (
          <ul>
            {payload.sentences.map((sentence) => (
              <li key={sentence}>{sentence}</li>
            ))}
          </ul>
        ) : (
          <p role="status">아직 조립된 근거 문장이 없어요.</p>
        )}
      </div>

      <label className="strategy-report__note">
        <span>메모 (선택)</span>
        <textarea
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          rows={3}
          maxLength={280}
          placeholder="추가로 남기고 싶은 관찰을 적어 보세요."
        />
      </label>

      <div className="lab-actions">
        <button type="button" className="lab-button lab-button--cta" onClick={handleCopy}>
          보고서 복사
        </button>
      </div>
      {copyStatus ? (
        <p className="lab-feedback" role="status">
          {copyStatus}
        </p>
      ) : null}
    </section>
  )
}
