import { useEffect, useId, useRef, useState } from 'react'
import { changelog } from '../data/changelog'

export function UpdateLogButton() {
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const previouslyFocused = document.activeElement as HTMLElement | null
    const trigger = triggerRef.current
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus()
      } else {
        trigger?.focus()
      }
    }
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="lab-button lab-button--ghost"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        업데이트 내역
      </button>

      {open ? (
        <div
          className="update-log-backdrop"
          role="presentation"
          onClick={() => setOpen(false)}
        >
          <div
            ref={dialogRef}
            className="update-log-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={titleId}>업데이트 내역</h2>
            <ul className="update-log-list">
              {changelog.map((entry) => (
                <li key={`${entry.date}-${entry.body}`}>
                  <span className="update-log-date">{entry.date}</span>
                  <p className="update-log-body">{entry.body}</p>
                </li>
              ))}
            </ul>
            <button
              ref={closeRef}
              type="button"
              className="lab-button lab-button--ghost"
              onClick={() => setOpen(false)}
            >
              닫기
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
