export type LabProgressStep = {
  id: string
  label: string
}

type LabProgressProps = {
  steps: readonly LabProgressStep[]
  currentStep: string
  completedSteps?: readonly string[]
}

export function LabProgress({
  steps,
  currentStep,
  completedSteps,
}: LabProgressProps) {
  const currentIndex = steps.findIndex((step) => step.id === currentStep)

  return (
    <nav className="lab-progress" aria-label="미션 진행 단계">
      <ol aria-label="미션 진행 단계">
        {steps.map((step, index) => {
          const current = step.id === currentStep
          const complete = completedSteps
            ? completedSteps.includes(step.id)
            : index < currentIndex

          return (
            <li
              key={step.id}
              aria-label={`${step.label} 단계`}
              aria-current={current ? 'step' : undefined}
              data-complete={complete ? 'true' : 'false'}
              data-current={current ? 'true' : 'false'}
            >
              <span className="lab-progress__number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="lab-progress__label">{step.label}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
