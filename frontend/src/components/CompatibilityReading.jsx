import React, { useState, useRef, useCallback, useEffect } from 'react'
import ReactDOM from 'react-dom'

const STEPS = {
    INTRO: 'intro',
    PERSON1_INFO: 'person1_info',
    PERSON1_SCAN: 'person1_scan',
    PERSON2_INFO: 'person2_info',
    PERSON2_SCAN: 'person2_scan',
    ANALYZING: 'analyzing',
    RESULT: 'result',
}

const ANALYSIS_MESSAGES = [
    '🔮 Connecting cosmic energies...',
    '💫 Reading both palms together...',
    '❤️ Analyzing heart line compatibility...',
    '🧠 Comparing head lines...',
    '🌿 Measuring life force harmony...',
    '✨ Calculating soul bond strength...',
    '🌙 Aligning your destinies...',
    '🔥 Measuring passion compatibility...',
]

// Moved OUTSIDE the parent component to prevent remounting on every keystroke
const PersonInfoForm = ({ personNum, data, setData, onNext }) => (
    <div style={{ padding: '24px', animation: 'fadeInUp 0.5s ease-out' }}>
        <div style={{
            textAlign: 'center', marginBottom: '28px',
            fontFamily: 'var(--font-display)', fontSize: '14px',
            letterSpacing: '3px', color: 'var(--neon-cyan)',
        }}>
            ✦ PERSON {personNum} ✦
        </div>

        <div style={{ marginBottom: '18px' }}>
            <label style={{
                fontFamily: 'var(--font-ui)', fontSize: '11px',
                letterSpacing: '2px', color: 'var(--neon-cyan)',
                marginBottom: '6px', display: 'block',
            }}>FULL NAME</label>
            <input
                type="text"
                value={data.name}
                onChange={e => setData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter name..."
                style={{
                    width: '100%', padding: '12px 16px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(168,85,247,0.15)',
                    color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
                    fontSize: '14px', outline: 'none',
                }}
            />
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '18px' }}>
            <div style={{ flex: 1 }}>
                <label style={{
                    fontFamily: 'var(--font-ui)', fontSize: '11px',
                    letterSpacing: '2px', color: 'var(--neon-cyan)',
                    marginBottom: '6px', display: 'block',
                }}>AGE</label>
                <input
                    type="number"
                    value={data.age}
                    onChange={e => setData(prev => ({ ...prev, age: e.target.value }))}
                    placeholder="Age"
                    style={{
                        width: '100%', padding: '12px 16px', borderRadius: '12px',
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(168,85,247,0.15)',
                        color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
                        fontSize: '14px', outline: 'none',
                    }}
                />
            </div>
            <div style={{ flex: 1 }}>
                <label style={{
                    fontFamily: 'var(--font-ui)', fontSize: '11px',
                    letterSpacing: '2px', color: 'var(--neon-cyan)',
                    marginBottom: '6px', display: 'block',
                }}>DATE OF BIRTH</label>
                <input
                    type="date"
                    value={data.dob}
                    onChange={e => setData(prev => ({ ...prev, dob: e.target.value }))}
                    style={{
                        width: '100%', padding: '12px 16px', borderRadius: '12px',
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(168,85,247,0.15)',
                        color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
                        fontSize: '14px', outline: 'none', colorScheme: 'dark',
                    }}
                />
            </div>
        </div>

        {/* Gender */}
        <div style={{ marginBottom: '24px' }}>
            <label style={{
                fontFamily: 'var(--font-ui)', fontSize: '11px',
                letterSpacing: '2px', color: 'var(--neon-cyan)',
                marginBottom: '10px', display: 'block',
            }}>GENDER</label>
            <div style={{ display: 'flex', gap: '12px' }}>
                {['male', 'female'].map(g => (
                    <button
                        key={g}
                        onClick={() => setData(prev => ({ ...prev, gender: g }))}
                        style={{
                            flex: 1, padding: '12px',
                            borderRadius: '12px',
                            background: data.gender === g
                                ? (g === 'male' ? 'rgba(0,240,255,0.1)' : 'rgba(255,45,149,0.1)')
                                : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${data.gender === g
                                ? (g === 'male' ? 'rgba(0,240,255,0.4)' : 'rgba(255,45,149,0.4)')
                                : 'rgba(255,255,255,0.06)'}`,
                            color: data.gender === g
                                ? (g === 'male' ? 'var(--neon-cyan)' : 'var(--neon-pink)')
                                : 'var(--text-dim)',
                            cursor: 'pointer',
                            fontFamily: 'var(--font-display)',
                            fontSize: '12px',
                            letterSpacing: '2px',
                            transition: 'all 0.2s',
                        }}
                    >
                        {g === 'male' ? '♂ MALE' : '♀ FEMALE'}
                    </button>
                ))}
            </div>
        </div>

        <button
            onClick={onNext}
            disabled={!data.name || !data.age || !data.dob || !data.gender}
            style={{
                width: '100%', padding: '14px',
                borderRadius: '14px',
                background: (data.name && data.age && data.dob && data.gender)
                    ? 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(255,45,149,0.15))'
                    : 'rgba(255,255,255,0.03)',
                border: `1px solid ${(data.name && data.age && data.dob && data.gender)
                    ? 'rgba(168,85,247,0.3)' : 'rgba(255,255,255,0.06)'}`,
                color: (data.name && data.age && data.dob && data.gender) ? 'var(--neon-purple)' : 'var(--text-dim)',
                cursor: (data.name && data.age && data.dob && data.gender) ? 'pointer' : 'not-allowed',
                fontFamily: 'var(--font-display)',
                fontSize: '13px', letterSpacing: '3px',
                transition: 'all 0.3s',
            }}
        >
            SCAN PALM →
        </button>
    </div>
)

// Moved OUTSIDE the parent component to prevent remounting
const PalmScanner = ({ personName, personNum, startCamera, stopCamera, handleCapture, videoRef, canvasRef, isValidating, validationError, onClearError }) => {
    useEffect(() => {
        startCamera()
        return () => stopCamera()
    }, [startCamera, stopCamera])

    return (
        <div style={{ padding: '20px', animation: 'fadeInUp 0.5s ease-out' }}>
            <div style={{
                textAlign: 'center', marginBottom: '16px',
                fontFamily: 'var(--font-display)', fontSize: '12px',
                letterSpacing: '3px', color: 'var(--neon-purple)',
            }}>
                SCANNING {personName?.toUpperCase()}'S PALM
            </div>

            <div style={{
                position: 'relative', borderRadius: '16px', overflow: 'hidden',
                border: `1px solid ${validationError ? 'rgba(255,80,80,0.4)' : 'rgba(168,85,247,0.2)'}`,
                aspectRatio: '4/3',
                transition: 'border-color 0.3s',
            }}>
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                />
                {/* Guide overlay */}
                <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    pointerEvents: 'none',
                }}>
                    <div style={{
                        width: '60%', height: '75%',
                        border: `2px dashed ${validationError ? 'rgba(255,80,80,0.5)' : 'rgba(168,85,247,0.4)'}`,
                        borderRadius: '50% 50% 42% 42%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        animation: 'borderGlow 3s ease-in-out infinite',
                        transition: 'border-color 0.3s',
                    }}>
                        <span style={{
                            fontFamily: 'var(--font-ui)', fontSize: '12px',
                            color: validationError ? 'rgba(255,80,80,0.8)' : 'rgba(168,85,247,0.6)',
                            letterSpacing: '3px',
                            textShadow: validationError ? '0 0 10px rgba(255,80,80,0.5)' : '0 0 10px rgba(168,85,247,0.5)',
                        }}>
                            {isValidating ? 'VALIDATING...' : 'PLACE PALM HERE'}
                        </span>
                    </div>
                </div>

                {/* Validating overlay */}
                {isValidating && (
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center',
                        gap: '12px',
                    }}>
                        <div style={{
                            width: '40px', height: '40px',
                            border: '3px solid rgba(168,85,247,0.2)',
                            borderTop: '3px solid var(--neon-purple)',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                        }} />
                        <span style={{
                            fontFamily: 'var(--font-display)', fontSize: '11px',
                            letterSpacing: '3px', color: 'var(--neon-purple)',
                        }}>
                            DETECTING PALM...
                        </span>
                    </div>
                )}
            </div>

            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {/* Validation error message */}
            {validationError && (
                <div style={{
                    marginTop: '12px', padding: '12px 16px',
                    borderRadius: '12px',
                    background: 'rgba(255,80,80,0.08)',
                    border: '1px solid rgba(255,80,80,0.2)',
                    animation: 'fadeInUp 0.3s ease-out',
                }}>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        marginBottom: '6px',
                    }}>
                        <span style={{ fontSize: '16px' }}>⚠️</span>
                        <span style={{
                            fontFamily: 'var(--font-display)', fontSize: '11px',
                            letterSpacing: '2px', color: 'rgba(255,120,120,1)',
                        }}>
                            PALM NOT DETECTED
                        </span>
                    </div>
                    <p style={{
                        fontFamily: 'var(--font-body)', fontSize: '13px',
                        color: 'rgba(255,180,180,0.9)', margin: 0, lineHeight: '1.4',
                    }}>
                        {validationError}
                    </p>
                    <p style={{
                        fontFamily: 'var(--font-ui)', fontSize: '11px',
                        color: 'var(--text-dim)', margin: '6px 0 0', letterSpacing: '1px',
                    }}>
                        Position your palm clearly in the frame and try again.
                    </p>
                </div>
            )}

            <button
                onClick={() => {
                    if (onClearError) onClearError()
                    handleCapture(personNum)
                }}
                disabled={isValidating}
                style={{
                    width: '100%', padding: '14px', marginTop: '12px',
                    borderRadius: '14px',
                    background: isValidating
                        ? 'rgba(255,255,255,0.03)'
                        : validationError
                            ? 'linear-gradient(135deg, rgba(255,80,80,0.12), rgba(255,160,80,0.08))'
                            : 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(0,240,255,0.1))',
                    border: `1px solid ${isValidating
                        ? 'rgba(255,255,255,0.06)'
                        : validationError
                            ? 'rgba(255,120,120,0.3)'
                            : 'rgba(168,85,247,0.3)'}`,
                    color: isValidating
                        ? 'var(--text-dim)'
                        : validationError
                            ? 'rgba(255,160,120,1)'
                            : 'var(--neon-purple)',
                    cursor: isValidating ? 'not-allowed' : 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontSize: '13px', letterSpacing: '3px',
                    transition: 'all 0.3s',
                    opacity: isValidating ? 0.6 : 1,
                }}
            >
                {isValidating ? '⏳ VALIDATING...' : validationError ? '🔄 RETRY CAPTURE' : '📸 CAPTURE PALM'}
            </button>
        </div>
    )
}

export default function CompatibilityReading({ isFullPage = false, onGoHome }) {
    const [isOpen, setIsOpen] = useState(isFullPage)
    const [isVisible, setIsVisible] = useState(isFullPage)
    const [step, setStep] = useState(STEPS.INTRO)
    const [person1, setPerson1] = useState({ name: '', age: '', dob: '', gender: null, image: null })
    const [person2, setPerson2] = useState({ name: '', age: '', dob: '', gender: null, image: null })
    const [result, setResult] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState(null)
    const [analysisMsg, setAnalysisMsg] = useState('')
    const [isValidating, setIsValidating] = useState(false)
    const [validationError, setValidationError] = useState(null)
    const [selectedLang, setSelectedLang] = useState('english')
    const [isTranslating, setIsTranslating] = useState(false)
    const videoRef = useRef(null)
    const streamRef = useRef(null)
    const canvasRef = useRef(null)

    useEffect(() => {
        if (isFullPage) return // Skip modal animation in full-page mode
        if (isOpen) {
            const t = setTimeout(() => setIsVisible(true), 50)
            return () => clearTimeout(t)
        } else {
            setIsVisible(false)
        }
    }, [isOpen, isFullPage])

    const startCamera = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
            })
            streamRef.current = stream
            if (videoRef.current) {
                videoRef.current.srcObject = stream
            }
        } catch (err) {
            setError('Cannot access camera. Please allow camera permissions.')
        }
    }, [])

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop())
            streamRef.current = null
        }
    }, [])

    const captureImage = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return null
        const canvas = canvasRef.current
        const video = videoRef.current
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(video, 0, 0)
        return canvas.toDataURL('image/jpeg', 0.85)
    }, [])

    const analyzeCompatibility = useCallback(async (person2Image, lang = 'english') => {
        setStep(STEPS.ANALYZING)
        setIsLoading(true)
        setError(null)
        setSelectedLang(lang)

        // Cycle through analysis messages
        let msgIdx = 0
        const msgInterval = setInterval(() => {
            setAnalysisMsg(ANALYSIS_MESSAGES[msgIdx % ANALYSIS_MESSAGES.length])
            msgIdx++
        }, 2000)

        try {
            const response = await fetch('/api/compatibility-reading', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    person1: {
                        name: person1.name,
                        age: person1.age,
                        dob: person1.dob,
                        gender: person1.gender,
                        image: person1.image,
                    },
                    person2: {
                        name: person2.name,
                        age: person2.age,
                        dob: person2.dob,
                        gender: person2.gender,
                        image: person2Image,
                    },
                    language: lang,
                }),
            })

            clearInterval(msgInterval)

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}))
                throw new Error(errData.detail || 'Failed to analyze compatibility.')
            }

            const data = await response.json()
            setResult(data.reading)
            setStep(STEPS.RESULT)
        } catch (err) {
            clearInterval(msgInterval)
            setError(err.message)
            setStep(STEPS.RESULT)
        } finally {
            setIsLoading(false)
        }
    }, [person1, person2])

    const handleLanguageSwitch = useCallback(async (lang) => {
        if (lang === selectedLang) return
        setSelectedLang(lang)
        setIsTranslating(true)

        try {
            const response = await fetch('/api/compatibility-reading', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    person1: {
                        name: person1.name,
                        age: person1.age,
                        dob: person1.dob,
                        gender: person1.gender,
                        image: person1.image,
                    },
                    person2: {
                        name: person2.name,
                        age: person2.age,
                        dob: person2.dob,
                        gender: person2.gender,
                        image: person2.image,
                    },
                    language: lang,
                }),
            })

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}))
                throw new Error(errData.detail || 'Failed to translate reading.')
            }

            const data = await response.json()
            setResult(data.reading)
        } catch (err) {
            setError(err.message)
        } finally {
            setIsTranslating(false)
        }
    }, [person1, person2, selectedLang])

    const handleCapture = useCallback(async (personNum) => {
        const imageData = captureImage()
        if (!imageData) return

        // Validate the palm image first
        setIsValidating(true)
        setValidationError(null)

        try {
            const validateResponse = await fetch('/api/validate-palm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageData }),
            })

            if (validateResponse.ok) {
                const validateData = await validateResponse.json()
                if (!validateData.is_valid) {
                    // NOT a palm — stay on scanner, show error, let user retry
                    setIsValidating(false)
                    setValidationError(validateData.message || 'This does not appear to be a human palm.')
                    return // Do NOT proceed — camera stays open
                }
            }
            // If validation endpoint fails, proceed anyway (don't block user)
        } catch (err) {
            // Network error — proceed anyway
            console.warn('Palm validation request failed, proceeding:', err)
        }

        setIsValidating(false)
        setValidationError(null)

        // Palm validated! Proceed to next step
        if (personNum === 1) {
            setPerson1(prev => ({ ...prev, image: imageData }))
            stopCamera()
            setStep(STEPS.PERSON2_INFO)
        } else {
            setPerson2(prev => ({ ...prev, image: imageData }))
            stopCamera()
            analyzeCompatibility(imageData)
        }
    }, [captureImage, stopCamera, analyzeCompatibility])

    const handleClose = () => {
        stopCamera()
        setIsOpen(false)
        setStep(STEPS.INTRO)
        setPerson1({ name: '', age: '', dob: '', gender: null, image: null })
        setPerson2({ name: '', age: '', dob: '', gender: null, image: null })
        setResult(null)
        setError(null)
        setIsValidating(false)
        setValidationError(null)
    }

    const handleReset = () => {
        stopCamera()
        setStep(STEPS.INTRO)
        setPerson1({ name: '', age: '', dob: '', gender: null, image: null })
        setPerson2({ name: '', age: '', dob: '', gender: null, image: null })
        setResult(null)
        setError(null)
        setIsValidating(false)
        setValidationError(null)
        setSelectedLang('english')
        setIsTranslating(false)
    }

    if (!isFullPage && !isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 16px', borderRadius: '12px',
                    background: 'rgba(255,45,149,0.04)',
                    border: '1px solid rgba(255,45,149,0.15)',
                    color: 'var(--text-dim)', cursor: 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontSize: '11px', letterSpacing: '2px',
                    transition: 'all 0.3s',
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,45,149,0.1)'
                    e.currentTarget.style.borderColor = 'rgba(255,45,149,0.3)'
                    e.currentTarget.style.color = 'var(--neon-pink)'
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,45,149,0.04)'
                    e.currentTarget.style.borderColor = 'rgba(255,45,149,0.15)'
                    e.currentTarget.style.color = 'var(--text-dim)'
                }}
            >
                <span style={{ fontSize: '14px' }}>💕</span>
                COMPATIBILITY
            </button>
        )
    }

    // Full-page mode: render inline, not in a portal
    if (isFullPage) {
        return (
            <div style={{
                maxWidth: '600px',
                margin: '0 auto',
                animation: 'fadeInUp 0.6s ease-out',
            }}>
                <div className="glass-card glass-card-glow" style={{
                    borderRadius: '28px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,45,149,0.15)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 100px rgba(255,45,149,0.05)',
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '24px 30px',
                        borderBottom: '1px solid rgba(255,45,149,0.1)',
                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                        gap: '12px',
                    }}>
                        <span style={{ fontSize: '28px' }}>💕</span>
                        <div>
                            <div style={{
                                fontFamily: 'var(--font-display)', fontSize: '18px',
                                letterSpacing: '4px', color: 'var(--neon-pink)',
                            }}>COMPATIBILITY READING</div>
                            <div style={{
                                fontFamily: 'var(--font-ui)', fontSize: '12px',
                                color: 'var(--text-dim)', letterSpacing: '2px',
                                textAlign: 'center',
                            }}>Soul Bond Analysis</div>
                        </div>
                    </div>

                    {/* Progress Indicator */}
                    <div style={{
                        padding: '16px 30px',
                        display: 'flex', justifyContent: 'center', gap: '8px',
                        borderBottom: '1px solid rgba(255,255,255,0.03)',
                    }}>
                        {Object.values(STEPS).map((s, i) => (
                            <div key={i} style={{
                                width: '8px', height: '8px', borderRadius: '50%',
                                background: Object.values(STEPS).indexOf(step) >= i
                                    ? 'var(--neon-pink)' : 'rgba(255,255,255,0.1)',
                                boxShadow: Object.values(STEPS).indexOf(step) >= i
                                    ? '0 0 10px rgba(255,45,149,0.5)' : 'none',
                                transition: 'all 0.4s ease',
                            }} />
                        ))}
                    </div>

                    {/* Content */}
                    <div style={{ minHeight: '400px' }}>
                        {step === STEPS.INTRO && (
                            <div style={{ padding: '50px 30px', textAlign: 'center', animation: 'fadeInUp 0.5s ease-out' }}>
                                {/* Back to Home button */}
                                {onGoHome && (
                                    <div style={{ marginBottom: '20px' }}>
                                        <button
                                            onClick={onGoHome}
                                            style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '8px',
                                                padding: '10px 20px', borderRadius: '14px',
                                                background: 'rgba(255,255,255,0.03)',
                                                border: '1px solid rgba(255,255,255,0.08)',
                                                color: 'var(--text-dim)', cursor: 'pointer',
                                                fontFamily: 'var(--font-display)',
                                                fontSize: '11px', letterSpacing: '2px',
                                                transition: 'all 0.3s ease',
                                                backdropFilter: 'blur(10px)',
                                            }}
                                            onMouseEnter={e => {
                                                e.currentTarget.style.background = 'rgba(168,85,247,0.1)'
                                                e.currentTarget.style.borderColor = 'rgba(168,85,247,0.3)'
                                                e.currentTarget.style.color = 'var(--neon-purple)'
                                            }}
                                            onMouseLeave={e => {
                                                e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                                                e.currentTarget.style.color = 'var(--text-dim)'
                                            }}
                                        >
                                            <span style={{ fontSize: '14px' }}>⟵</span>
                                            BACK TO HOME
                                        </button>
                                    </div>
                                )}
                                <div style={{ fontSize: '72px', marginBottom: '24px', filter: 'drop-shadow(0 0 25px rgba(255,45,149,0.3))' }}>💕</div>
                                <div style={{
                                    fontFamily: 'var(--font-display)', fontSize: '20px',
                                    letterSpacing: '5px', color: 'var(--neon-pink)',
                                    marginBottom: '16px',
                                }}>SOUL BOND READING</div>
                                <div style={{
                                    fontFamily: 'var(--font-ui)', fontSize: '15px',
                                    color: 'var(--text-secondary)', lineHeight: '1.8',
                                    marginBottom: '36px', maxWidth: '400px', margin: '0 auto 36px',
                                }}>
                                    Discover your cosmic compatibility! Scan both palms and the AI Oracle will reveal your relationship dynamics, emotional bond, and destiny together.
                                </div>
                                <div style={{
                                    display: 'flex', justifyContent: 'center', gap: '24px',
                                    marginBottom: '36px',
                                }}>
                                    {['❤️ Love', '🤝 Trust', '🔥 Passion', '🌟 Destiny'].map((item, i) => (
                                        <div key={i} style={{
                                            fontFamily: 'var(--font-ui)',
                                            fontSize: '12px', color: 'var(--text-dim)',
                                            letterSpacing: '1px',
                                        }}>{item}</div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setStep(STEPS.PERSON1_INFO)}
                                    className="btn-neon btn-neon-pink btn-large"
                                >
                                    BEGIN READING →
                                </button>
                            </div>
                        )}

                        {step === STEPS.PERSON1_INFO && (
                            <PersonInfoForm
                                personNum={1}
                                data={person1}
                                setData={setPerson1}
                                onNext={() => setStep(STEPS.PERSON1_SCAN)}
                            />
                        )}

                        {step === STEPS.PERSON1_SCAN && (
                            <PalmScanner personNum={1} personName={person1.name} startCamera={startCamera} stopCamera={stopCamera} handleCapture={handleCapture} videoRef={videoRef} canvasRef={canvasRef} isValidating={isValidating} validationError={validationError} onClearError={() => setValidationError(null)} />
                        )}

                        {step === STEPS.PERSON2_INFO && (
                            <div>
                                <div style={{
                                    padding: '14px 30px', display: 'flex', alignItems: 'center', gap: '10px',
                                    background: 'rgba(0,255,136,0.04)',
                                    borderBottom: '1px solid rgba(0,255,136,0.1)',
                                }}>
                                    <span>✅</span>
                                    <span style={{
                                        fontFamily: 'var(--font-ui)', fontSize: '12px',
                                        color: 'var(--neon-green)', letterSpacing: '1px',
                                    }}>
                                        {person1.name}'s palm captured successfully
                                    </span>
                                </div>
                                <PersonInfoForm
                                    personNum={2}
                                    data={person2}
                                    setData={setPerson2}
                                    onNext={() => setStep(STEPS.PERSON2_SCAN)}
                                />
                            </div>
                        )}

                        {step === STEPS.PERSON2_SCAN && (
                            <PalmScanner personNum={2} personName={person2.name} startCamera={startCamera} stopCamera={stopCamera} handleCapture={handleCapture} videoRef={videoRef} canvasRef={canvasRef} isValidating={isValidating} validationError={validationError} onClearError={() => setValidationError(null)} />
                        )}

                        {step === STEPS.ANALYZING && (
                            <div style={{ padding: '60px 30px', textAlign: 'center', animation: 'fadeInUp 0.5s ease-out' }}>
                                <div style={{
                                    display: 'flex', justifyContent: 'center', gap: '24px',
                                    marginBottom: '32px',
                                }}>
                                    {[person1, person2].map((p, i) => (
                                        <div key={i} style={{
                                            width: '100px', height: '100px', borderRadius: '50%',
                                            overflow: 'hidden',
                                            border: `2px solid ${i === 0 ? 'rgba(0,240,255,0.3)' : 'rgba(255,45,149,0.3)'}`,
                                            animation: `breathe 2s ease-in-out infinite ${i * 0.5}s`,
                                        }}>
                                            {p.image && <img src={p.image} alt="" style={{
                                                width: '100%', height: '100%', objectFit: 'cover',
                                            }} />}
                                        </div>
                                    ))}
                                </div>
                                <div style={{
                                    fontSize: '48px', marginBottom: '24px',
                                    animation: 'breathe 1.5s ease-in-out infinite',
                                }}>❤️</div>
                                <div className="loading-ring" style={{ margin: '0 auto 28px' }} />
                                <div style={{
                                    fontFamily: 'var(--font-display)', fontSize: '14px',
                                    letterSpacing: '4px', color: 'var(--neon-pink)',
                                    marginBottom: '10px',
                                }}>ANALYZING COMPATIBILITY</div>
                                <div style={{
                                    fontFamily: 'var(--font-ui)', fontSize: '14px',
                                    color: 'var(--text-secondary)',
                                    height: '24px',
                                    transition: 'all 0.3s',
                                }}>{analysisMsg}</div>
                            </div>
                        )}

                        {step === STEPS.RESULT && (
                            <div style={{ padding: '28px 30px', animation: 'fadeInUp 0.5s ease-out' }}>
                                {error ? (
                                    <div style={{
                                        textAlign: 'center', padding: '50px 20px',
                                        color: 'var(--neon-pink)',
                                    }}>
                                        <div style={{ fontSize: '56px', marginBottom: '20px' }}>⚠️</div>
                                        <div style={{ fontFamily: 'var(--font-ui)', fontSize: '15px', marginBottom: '24px' }}>
                                            {error}
                                        </div>
                                        <button onClick={handleReset} className="btn-neon btn-neon-pink">
                                            Try Again
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            gap: '20px', marginBottom: '20px',
                                        }}>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{
                                                    width: '70px', height: '70px', borderRadius: '50%',
                                                    overflow: 'hidden',
                                                    border: '2px solid rgba(0,240,255,0.3)',
                                                    margin: '0 auto 8px',
                                                }}>
                                                    {person1.image && <img src={person1.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                                </div>
                                                <div style={{
                                                    fontFamily: 'var(--font-ui)', fontSize: '12px',
                                                    color: 'var(--neon-cyan)', letterSpacing: '1px',
                                                }}>{person1.name}</div>
                                            </div>
                                            <div style={{ fontSize: '32px' }}>💕</div>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{
                                                    width: '70px', height: '70px', borderRadius: '50%',
                                                    overflow: 'hidden',
                                                    border: '2px solid rgba(255,45,149,0.3)',
                                                    margin: '0 auto 8px',
                                                }}>
                                                    {person2.image && <img src={person2.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                                </div>
                                                <div style={{
                                                    fontFamily: 'var(--font-ui)', fontSize: '12px',
                                                    color: 'var(--neon-pink)', letterSpacing: '1px',
                                                }}>{person2.name}</div>
                                            </div>
                                        </div>

                                        {/* Language Toggle */}
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            marginBottom: '24px',
                                        }}>
                                            <div style={{
                                                display: 'flex',
                                                background: 'rgba(255, 255, 255, 0.03)',
                                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                                borderRadius: '16px',
                                                padding: '4px',
                                                backdropFilter: 'blur(10px)',
                                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
                                            }}>
                                                <button
                                                    onClick={() => handleLanguageSwitch('english')}
                                                    disabled={isTranslating}
                                                    style={{
                                                        padding: '10px 24px',
                                                        borderRadius: '12px',
                                                        border: 'none',
                                                        cursor: isTranslating ? 'wait' : 'pointer',
                                                        fontFamily: 'var(--font-display)',
                                                        fontSize: '13px',
                                                        letterSpacing: '2px',
                                                        transition: 'all 0.3s ease',
                                                        background: selectedLang === 'english'
                                                            ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(168, 85, 247, 0.15))'
                                                            : 'transparent',
                                                        color: selectedLang === 'english'
                                                            ? 'var(--neon-cyan)'
                                                            : 'var(--text-dim)',
                                                        boxShadow: selectedLang === 'english'
                                                            ? '0 0 15px rgba(0, 240, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                                                            : 'none',
                                                        borderBottom: selectedLang === 'english'
                                                            ? '2px solid var(--neon-cyan)'
                                                            : '2px solid transparent',
                                                        opacity: isTranslating ? 0.6 : 1,
                                                    }}
                                                >
                                                    🇬🇧 ENGLISH
                                                </button>
                                                <button
                                                    onClick={() => handleLanguageSwitch('hindi')}
                                                    disabled={isTranslating}
                                                    style={{
                                                        padding: '10px 24px',
                                                        borderRadius: '12px',
                                                        border: 'none',
                                                        cursor: isTranslating ? 'wait' : 'pointer',
                                                        fontFamily: 'var(--font-display)',
                                                        fontSize: '13px',
                                                        letterSpacing: '2px',
                                                        transition: 'all 0.3s ease',
                                                        background: selectedLang === 'hindi'
                                                            ? 'linear-gradient(135deg, rgba(255, 215, 0, 0.15), rgba(255, 140, 0, 0.15))'
                                                            : 'transparent',
                                                        color: selectedLang === 'hindi'
                                                            ? 'var(--neon-gold)'
                                                            : 'var(--text-dim)',
                                                        boxShadow: selectedLang === 'hindi'
                                                            ? '0 0 15px rgba(255, 215, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
                                                            : 'none',
                                                        borderBottom: selectedLang === 'hindi'
                                                            ? '2px solid var(--neon-gold)'
                                                            : '2px solid transparent',
                                                        opacity: isTranslating ? 0.6 : 1,
                                                    }}
                                                >
                                                    🇮🇳 हिंदी
                                                </button>
                                            </div>
                                        </div>

                                        {/* Translating indicator */}
                                        {isTranslating && (
                                            <div style={{
                                                textAlign: 'center', padding: '16px',
                                                marginBottom: '16px',
                                                animation: 'fadeInUp 0.3s ease-out',
                                            }}>
                                                <div style={{
                                                    width: '28px', height: '28px',
                                                    border: '3px solid rgba(255,215,0,0.2)',
                                                    borderTop: '3px solid var(--neon-gold)',
                                                    borderRadius: '50%',
                                                    animation: 'spin 1s linear infinite',
                                                    margin: '0 auto 10px',
                                                }} />
                                                <div style={{
                                                    fontFamily: 'var(--font-display)',
                                                    fontSize: '11px', letterSpacing: '3px',
                                                    color: 'var(--neon-gold)',
                                                }}>
                                                    {selectedLang === 'hindi' ? 'हिंदी में अनुवाद हो रहा है...' : 'TRANSLATING...'}
                                                </div>
                                            </div>
                                        )}

                                        <div style={{
                                            fontFamily: 'var(--font-body)',
                                            fontSize: '14px', lineHeight: '1.8',
                                            color: 'var(--text-secondary)',
                                            whiteSpace: 'pre-wrap',
                                            opacity: isTranslating ? 0.3 : 1,
                                            transition: 'opacity 0.3s',
                                        }}>
                                            {result?.split('\n').map((line, i) => {
                                                const isHeader = line.startsWith('#')
                                                const cleanLine = line.replace(/^#{1,6}\s*/, '').replace(/\*\*/g, '')
                                                if (isHeader) {
                                                    return (
                                                        <div key={i} style={{
                                                            fontFamily: 'var(--font-display)',
                                                            fontSize: '13px', letterSpacing: '2px',
                                                            color: 'var(--neon-pink)',
                                                            margin: '24px 0 12px',
                                                            paddingBottom: '8px',
                                                            borderBottom: '1px solid rgba(255,45,149,0.1)',
                                                        }}>{cleanLine}</div>
                                                    )
                                                }
                                                if (!line.trim()) return <br key={i} />
                                                return <p key={i} style={{ marginBottom: '8px' }}>{cleanLine}</p>
                                            })}
                                        </div>

                                        <div style={{
                                            display: 'flex', gap: '14px', marginTop: '28px',
                                            justifyContent: 'center', flexWrap: 'wrap',
                                        }}>
                                            <button
                                                onClick={handleReset}
                                                className="btn-neon btn-neon-pink"
                                                style={{ padding: '14px 28px', fontSize: '12px' }}
                                            >
                                                🔄 New Reading
                                            </button>
                                            {onGoHome && (
                                                <button
                                                    onClick={onGoHome}
                                                    className="btn-neon btn-neon-purple"
                                                    style={{ padding: '14px 28px', fontSize: '12px' }}
                                                >
                                                    🏠 Back to Home
                                                </button>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    return ReactDOM.createPortal(
        <div
            style={{
                position: 'fixed', inset: 0, zIndex: 2000,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
                opacity: isVisible ? 1 : 0, transition: 'opacity 0.3s',
            }}
            onClick={e => { if (e.target === e.currentTarget) handleClose() }}
        >
            <div style={{
                width: '90%', maxWidth: '520px', maxHeight: '85vh',
                borderRadius: '24px',
                background: 'rgba(10,10,25,0.97)',
                border: '1px solid rgba(255,45,149,0.15)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 100px rgba(255,45,149,0.05)',
                display: 'flex', flexDirection: 'column',
                overflow: 'hidden',
                transform: isVisible ? 'scale(1)' : 'scale(0.95)',
                transition: 'transform 0.3s',
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid rgba(255,45,149,0.1)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    flexShrink: 0,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '24px' }}>💕</span>
                        <div>
                            <div style={{
                                fontFamily: 'var(--font-display)', fontSize: '15px',
                                letterSpacing: '3px', color: 'var(--neon-pink)',
                            }}>COMPATIBILITY</div>
                            <div style={{
                                fontFamily: 'var(--font-ui)', fontSize: '11px',
                                color: 'var(--text-dim)', letterSpacing: '1px',
                            }}>Two Palm Analysis</div>
                        </div>
                    </div>
                    <button
                        onClick={handleClose}
                        style={{
                            width: '32px', height: '32px', borderRadius: '10px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'var(--text-dim)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '16px',
                        }}
                    >✕</button>
                </div>

                {/* Content */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {step === STEPS.INTRO && (
                        <div style={{ padding: '40px 24px', textAlign: 'center', animation: 'fadeInUp 0.5s ease-out' }}>
                            <div style={{ fontSize: '64px', marginBottom: '20px', filter: 'drop-shadow(0 0 20px rgba(255,45,149,0.3))' }}>💕</div>
                            <div style={{
                                fontFamily: 'var(--font-display)', fontSize: '18px',
                                letterSpacing: '4px', color: 'var(--neon-pink)',
                                marginBottom: '12px',
                            }}>SOUL BOND READING</div>
                            <div style={{
                                fontFamily: 'var(--font-ui)', fontSize: '14px',
                                color: 'var(--text-secondary)', lineHeight: '1.8',
                                marginBottom: '30px',
                            }}>
                                Discover your cosmic compatibility! Scan both palms and the AI Oracle will reveal your relationship dynamics, emotional bond, and destiny together.
                            </div>
                            <div style={{
                                display: 'flex', justifyContent: 'center', gap: '20px',
                                marginBottom: '30px',
                            }}>
                                {['❤️ Love', '🤝 Trust', '🔥 Passion', '🌟 Destiny'].map((item, i) => (
                                    <div key={i} style={{
                                        fontFamily: 'var(--font-ui)',
                                        fontSize: '11px', color: 'var(--text-dim)',
                                        letterSpacing: '1px',
                                    }}>{item}</div>
                                ))}
                            </div>
                            <button
                                onClick={() => setStep(STEPS.PERSON1_INFO)}
                                style={{
                                    padding: '16px 48px', borderRadius: '16px',
                                    background: 'linear-gradient(135deg, rgba(255,45,149,0.15), rgba(168,85,247,0.1))',
                                    border: '1px solid rgba(255,45,149,0.3)',
                                    color: 'var(--neon-pink)', cursor: 'pointer',
                                    fontFamily: 'var(--font-display)',
                                    fontSize: '14px', letterSpacing: '3px',
                                    transition: 'all 0.3s',
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.boxShadow = '0 0 30px rgba(255,45,149,0.2)'
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.boxShadow = 'none'
                                }}
                            >
                                BEGIN →
                            </button>
                        </div>
                    )}

                    {step === STEPS.PERSON1_INFO && (
                        <PersonInfoForm
                            personNum={1}
                            data={person1}
                            setData={setPerson1}
                            onNext={() => setStep(STEPS.PERSON1_SCAN)}
                        />
                    )}

                    {step === STEPS.PERSON1_SCAN && (
                        <PalmScanner personNum={1} personName={person1.name} startCamera={startCamera} stopCamera={stopCamera} handleCapture={handleCapture} videoRef={videoRef} canvasRef={canvasRef} isValidating={isValidating} validationError={validationError} onClearError={() => setValidationError(null)} />
                    )}

                    {step === STEPS.PERSON2_INFO && (
                        <div>
                            {/* Show Person 1 captured */}
                            <div style={{
                                padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '10px',
                                background: 'rgba(0,255,136,0.04)',
                                borderBottom: '1px solid rgba(0,255,136,0.1)',
                            }}>
                                <span>✅</span>
                                <span style={{
                                    fontFamily: 'var(--font-ui)', fontSize: '12px',
                                    color: 'var(--neon-green)', letterSpacing: '1px',
                                }}>
                                    {person1.name}'s palm captured
                                </span>
                            </div>
                            <PersonInfoForm
                                personNum={2}
                                data={person2}
                                setData={setPerson2}
                                onNext={() => setStep(STEPS.PERSON2_SCAN)}
                            />
                        </div>
                    )}

                    {step === STEPS.PERSON2_SCAN && (
                        <PalmScanner personNum={2} personName={person2.name} startCamera={startCamera} stopCamera={stopCamera} handleCapture={handleCapture} videoRef={videoRef} canvasRef={canvasRef} isValidating={isValidating} validationError={validationError} onClearError={() => setValidationError(null)} />
                    )}

                    {step === STEPS.ANALYZING && (
                        <div style={{ padding: '60px 24px', textAlign: 'center', animation: 'fadeInUp 0.5s ease-out' }}>
                            {/* Two palm images */}
                            <div style={{
                                display: 'flex', justifyContent: 'center', gap: '20px',
                                marginBottom: '30px',
                            }}>
                                {[person1, person2].map((p, i) => (
                                    <div key={i} style={{
                                        width: '90px', height: '90px', borderRadius: '50%',
                                        overflow: 'hidden',
                                        border: `2px solid ${i === 0 ? 'rgba(0,240,255,0.3)' : 'rgba(255,45,149,0.3)'}`,
                                        animation: `breathe 2s ease-in-out infinite ${i * 0.5}s`,
                                    }}>
                                        {p.image && <img src={p.image} alt="" style={{
                                            width: '100%', height: '100%', objectFit: 'cover',
                                        }} />}
                                    </div>
                                ))}
                            </div>

                            {/* Heart connector animation */}
                            <div style={{
                                fontSize: '40px', marginBottom: '20px',
                                animation: 'breathe 1.5s ease-in-out infinite',
                            }}>❤️</div>

                            <div className="loading-ring" style={{ margin: '0 auto 24px' }} />
                            <div style={{
                                fontFamily: 'var(--font-display)', fontSize: '13px',
                                letterSpacing: '3px', color: 'var(--neon-pink)',
                                marginBottom: '8px',
                            }}>ANALYZING COMPATIBILITY</div>
                            <div style={{
                                fontFamily: 'var(--font-ui)', fontSize: '13px',
                                color: 'var(--text-secondary)',
                                height: '20px',
                                transition: 'all 0.3s',
                            }}>{analysisMsg}</div>
                        </div>
                    )}

                    {step === STEPS.RESULT && (
                        <div style={{ padding: '24px', animation: 'fadeInUp 0.5s ease-out' }}>
                            {error ? (
                                <div style={{
                                    textAlign: 'center', padding: '40px 20px',
                                    color: 'var(--neon-pink)',
                                }}>
                                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
                                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: '14px', marginBottom: '20px' }}>
                                        {error}
                                    </div>
                                    <button onClick={handleReset} className="btn-neon btn-neon-pink">
                                        Try Again
                                    </button>
                                </div>
                            ) : (
                                <>
                                    {/* Partner avatars */}
                                    <div style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        gap: '16px', marginBottom: '24px',
                                    }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{
                                                width: '60px', height: '60px', borderRadius: '50%',
                                                overflow: 'hidden',
                                                border: '2px solid rgba(0,240,255,0.3)',
                                                margin: '0 auto 6px',
                                            }}>
                                                {person1.image && <img src={person1.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                            </div>
                                            <div style={{
                                                fontFamily: 'var(--font-ui)', fontSize: '11px',
                                                color: 'var(--neon-cyan)', letterSpacing: '1px',
                                            }}>{person1.name}</div>
                                        </div>

                                        <div style={{ fontSize: '28px' }}>💕</div>

                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{
                                                width: '60px', height: '60px', borderRadius: '50%',
                                                overflow: 'hidden',
                                                border: '2px solid rgba(255,45,149,0.3)',
                                                margin: '0 auto 6px',
                                            }}>
                                                {person2.image && <img src={person2.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                            </div>
                                            <div style={{
                                                fontFamily: 'var(--font-ui)', fontSize: '11px',
                                                color: 'var(--neon-pink)', letterSpacing: '1px',
                                            }}>{person2.name}</div>
                                        </div>
                                    </div>

                                    {/* Reading */}
                                    <div style={{
                                        fontFamily: 'var(--font-body)',
                                        fontSize: '14px', lineHeight: '1.8',
                                        color: 'var(--text-secondary)',
                                        whiteSpace: 'pre-wrap',
                                    }}>
                                        {result?.split('\n').map((line, i) => {
                                            const isHeader = line.startsWith('#')
                                            const cleanLine = line.replace(/^#{1,6}\s*/, '').replace(/\*\*/g, '')
                                            if (isHeader) {
                                                return (
                                                    <div key={i} style={{
                                                        fontFamily: 'var(--font-display)',
                                                        fontSize: '13px', letterSpacing: '2px',
                                                        color: 'var(--neon-pink)',
                                                        margin: '20px 0 10px',
                                                        paddingBottom: '8px',
                                                        borderBottom: '1px solid rgba(255,45,149,0.1)',
                                                    }}>{cleanLine}</div>
                                                )
                                            }
                                            if (!line.trim()) return <br key={i} />
                                            return <p key={i} style={{ marginBottom: '8px' }}>{cleanLine}</p>
                                        })}
                                    </div>

                                    {/* Actions */}
                                    <div style={{
                                        display: 'flex', gap: '12px', marginTop: '24px',
                                        justifyContent: 'center',
                                    }}>
                                        <button
                                            onClick={handleReset}
                                            className="btn-neon btn-neon-pink"
                                            style={{ padding: '12px 24px', fontSize: '11px' }}
                                        >
                                            🔄 New Reading
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}
