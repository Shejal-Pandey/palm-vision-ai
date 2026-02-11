import React from 'react'

export default function ProgressStepper({ steps, currentStep }) {
    return (
        <div className="progress-bar">
            {steps.map((step, idx) => (
                <React.Fragment key={step}>
                    <div className="progress-step">
                        <div
                            className={`progress-dot ${idx < currentStep ? 'completed' : idx === currentStep ? 'active' : ''
                                }`}
                        >
                            {idx < currentStep ? '✓' : idx + 1}
                        </div>
                        <span
                            className={`progress-label ${idx < currentStep ? 'completed' : idx === currentStep ? 'active' : ''
                                }`}
                        >
                            {step}
                        </span>
                    </div>
                    {idx < steps.length - 1 && (
                        <div
                            className={`progress-line ${idx < currentStep ? 'completed' : idx === currentStep ? 'active' : ''
                                }`}
                        />
                    )}
                </React.Fragment>
            ))}
        </div>
    )
}
