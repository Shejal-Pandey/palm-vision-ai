import React, { useState, useEffect, useRef, useCallback } from 'react'
import CosmicProfile from './CosmicProfile'

export default function ResultStep({ reading, isLoading, error, userData, onReset, onRetake, onTranslate, onDownloadPDF, currentLanguage = 'english' }) {
    const [showPalmLines, setShowPalmLines] = useState(true)
    const [isVisible, setIsVisible] = useState(false)
    const [revealedSections, setRevealedSections] = useState(0)
    const timerRef = useRef(null)
    const [selectedLang, setSelectedLang] = useState(currentLanguage)

    // ============ TTS STATE ============
    const [speechState, setSpeechState] = useState('idle') // 'idle' | 'speaking' | 'paused'
    const [speechProgress, setSpeechProgress] = useState(0)
    const utteranceRef = useRef(null)
    const progressIntervalRef = useRef(null)
    const keepAliveRef = useRef(null)
    const chunksRef = useRef([])
    const currentChunkRef = useRef(0)
    const voicesLoadedRef = useRef(false)

    useEffect(() => {
        const t = setTimeout(() => setIsVisible(true), 100)
        return () => clearTimeout(t)
    }, [])

    // Pre-load voices — they load asynchronously in most browsers
    useEffect(() => {
        const loadVoices = () => {
            const voices = window.speechSynthesis.getVoices()
            if (voices.length > 0) voicesLoadedRef.current = true
        }
        loadVoices()
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
        return () => {
            window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
        }
    }, [])

    // Cleanup TTS on unmount
    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel()
            if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
            if (keepAliveRef.current) clearInterval(keepAliveRef.current)
        }
    }, [])

    // Stop speech when reading changes (e.g. language switch)
    useEffect(() => {
        stopSpeech()
    }, [reading])

    // ============ TTS FUNCTIONS ============
    const getVoice = useCallback((lang) => {
        const voices = window.speechSynthesis.getVoices()
        if (lang === 'hindi') {
            return voices.find(v => v.lang === 'hi-IN') ||
                voices.find(v => v.lang.startsWith('hi')) ||
                voices.find(v => v.name.toLowerCase().includes('hindi')) ||
                null
        }
        // English — prefer natural voices
        return voices.find(v => v.lang === 'en-US' && v.name.includes('Samantha')) ||
            voices.find(v => v.lang === 'en-US' && v.name.includes('Karen')) ||
            voices.find(v => v.lang === 'en-US' && v.name.includes('Daniel')) ||
            voices.find(v => v.lang === 'en-US' && !v.name.includes('Compact')) ||
            voices.find(v => v.lang.startsWith('en')) ||
            null
    }, [])

    const stopSpeech = useCallback(() => {
        window.speechSynthesis.cancel()
        setSpeechState('idle')
        setSpeechProgress(0)
        chunksRef.current = []
        currentChunkRef.current = 0
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current)
            progressIntervalRef.current = null
        }
        if (keepAliveRef.current) {
            clearInterval(keepAliveRef.current)
            keepAliveRef.current = null
        }
    }, [])

    // Split text into chunks to avoid Chrome's ~15s cutoff
    const splitIntoChunks = useCallback((text) => {
        const sentences = text.match(/[^.!?।]+[.!?।]+\s*/g) || [text]
        const chunks = []
        let current = ''
        for (const sentence of sentences) {
            if ((current + sentence).length > 200) {
                if (current.trim()) chunks.push(current.trim())
                current = sentence
            } else {
                current += sentence
            }
        }
        if (current.trim()) chunks.push(current.trim())
        return chunks.length > 0 ? chunks : [text]
    }, [])

    const speakChunk = useCallback((chunkIndex, chunks, lang, totalWords) => {
        if (chunkIndex >= chunks.length) {
            setSpeechState('idle')
            setSpeechProgress(100)
            setTimeout(() => setSpeechProgress(0), 500)
            if (keepAliveRef.current) clearInterval(keepAliveRef.current)
            if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
            return
        }

        const utterance = new SpeechSynthesisUtterance(chunks[chunkIndex])
        utterance.rate = 0.95
        utterance.pitch = 1.05
        utterance.volume = 1
        utterance.lang = lang === 'hindi' ? 'hi-IN' : 'en-US'
        const voice = getVoice(lang)
        if (voice) utterance.voice = voice

        utterance.onend = () => {
            currentChunkRef.current = chunkIndex + 1
            speakChunk(chunkIndex + 1, chunks, lang, totalWords)
        }

        utterance.onerror = (e) => {
            if (e.error === 'canceled' || e.error === 'interrupted') return
            console.warn('Speech error on chunk', chunkIndex, e.error)
            // Try next chunk
            currentChunkRef.current = chunkIndex + 1
            speakChunk(chunkIndex + 1, chunks, lang, totalWords)
        }

        utteranceRef.current = utterance
        window.speechSynthesis.speak(utterance)
    }, [getVoice])

    const startSpeech = useCallback(() => {
        if (!reading) return

        // Stop any existing speech
        window.speechSynthesis.cancel()
        if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
        if (keepAliveRef.current) clearInterval(keepAliveRef.current)

        // Clean the text for speech
        const cleanText = reading
            .replace(/#{1,6}\s*/g, '')
            .replace(/\*\*/g, '')
            .replace(/\*/g, '')
            .replace(/[^\w\s.,!?;:'"()-।\u0900-\u097F]/g, '') // keep Hindi chars
            .replace(/[-]{2,}/g, ', ')
            .replace(/\s{2,}/g, ' ')
            .trim()

        if (!cleanText) return

        const lang = selectedLang || currentLanguage

        // Split into chunks for reliable playback
        const chunks = splitIntoChunks(cleanText)
        chunksRef.current = chunks
        currentChunkRef.current = 0

        setSpeechState('speaking')

        // Progress animation
        const totalWords = cleanText.split(/\s+/).length
        const estimatedDuration = (totalWords / 2.5) * 1000
        let elapsed = 0
        progressIntervalRef.current = setInterval(() => {
            elapsed += 100
            const pct = Math.min((elapsed / estimatedDuration) * 100, 98)
            setSpeechProgress(pct)
        }, 100)

        // Chrome keepalive: pause/resume every 10s to prevent auto-stop
        keepAliveRef.current = setInterval(() => {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
                window.speechSynthesis.pause()
                window.speechSynthesis.resume()
            }
        }, 10000)

        speakChunk(0, chunks, lang, totalWords)
    }, [reading, selectedLang, currentLanguage, splitIntoChunks, speakChunk])

    const togglePauseSpeech = useCallback(() => {
        if (speechState === 'speaking') {
            window.speechSynthesis.pause()
            setSpeechState('paused')
        } else if (speechState === 'paused') {
            window.speechSynthesis.resume()
            setSpeechState('speaking')
        }
    }, [speechState])

    const handleReadAloud = useCallback(() => {
        if (speechState === 'idle') {
            startSpeech()
        } else if (speechState === 'speaking') {
            togglePauseSpeech()
        } else if (speechState === 'paused') {
            togglePauseSpeech()
        }
    }, [speechState, startSpeech, togglePauseSpeech])

    // Parse the reading into sections
    const parseReading = (text) => {
        if (!text) return []

        const sections = []
        const lines = text.split('\n')
        let currentSection = null

        for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed) continue

            if (
                trimmed.startsWith('##') ||
                (trimmed.startsWith('**') && trimmed.endsWith('**')) ||
                /^\d+[\.)\-]\s*\*?\*?[A-Z]/.test(trimmed)
            ) {
                if (currentSection) sections.push(currentSection)
                const title = trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '').replace(/^\d+[\.)\-]\s*/, '')
                currentSection = { title, content: '' }
            } else if (currentSection) {
                currentSection.content += (currentSection.content ? '\n' : '') + trimmed.replace(/\*\*/g, '')
            } else {
                currentSection = { title: '🔮 Palm Reading Overview', content: trimmed.replace(/\*\*/g, '') }
            }
        }
        if (currentSection) sections.push(currentSection)

        return sections.length > 0 ? sections : [{ title: '🔮 Your Palm Reading', content: text }]
    }

    const sectionIcons = ['✨', '💫', '🌟', '⭐', '🔮', '💎', '🌙', '☀️', '🪐', '🌊', '⚡', '🦋']
    const sectionColors = [
        'var(--neon-cyan)',
        'var(--neon-purple)',
        'var(--neon-pink)',
        'var(--neon-gold)',
        'var(--neon-green)',
        'var(--neon-blue)',
        'var(--neon-teal)',
        'var(--neon-orange)',
    ]

    const sections = reading ? parseReading(reading) : []

    // Progressive reveal of sections
    useEffect(() => {
        if (reading && sections.length > 0) {
            setRevealedSections(0)
            let count = 0
            timerRef.current = setInterval(() => {
                count++
                setRevealedSections(count)
                if (count >= sections.length) {
                    clearInterval(timerRef.current)
                }
            }, 250)
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [reading])

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div
                className="step-container"
                style={{
                    opacity: isVisible ? 1 : 0,
                    transition: 'opacity 0.8s',
                    width: '100%',
                    maxWidth: '580px',
                }}
            >
                <div className="glass-card glass-card-glow">
                    <div className="loading-container">
                        {/* Animated Logo */}
                        <div style={{ position: 'relative', marginBottom: '20px' }}>
                            <div className="loading-ring" />
                            <img
                                src="/logo.png"
                                alt="Processing"
                                style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '20px',
                                    objectFit: 'cover',
                                    animation: 'breathe 2s ease-in-out infinite',
                                    filter: 'drop-shadow(0 0 20px rgba(168, 85, 247, 0.4))',
                                }}
                            />
                        </div>

                        <div className="loading-text">ANALYZING PALM</div>
                        <div className="loading-subtext">
                            The AI Oracle is reading the lines of destiny...
                        </div>

                        {/* Loading bar */}
                        <div className="loading-bar-container">
                            <div className="loading-bar" />
                        </div>

                        {/* Palm Image Preview with Biometric Scan */}
                        {userData.capturedImage && (
                            <div
                                style={{
                                    width: '180px',
                                    height: '135px',
                                    borderRadius: '18px',
                                    overflow: 'hidden',
                                    border: '1px solid rgba(0, 240, 255, 0.3)',
                                    marginTop: '24px',
                                    position: 'relative',
                                    boxShadow: '0 0 20px rgba(0, 240, 255, 0.15)',
                                }}
                            >
                                <img
                                    src={userData.capturedImage}
                                    alt="Captured palm"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(100%) contrast(1.2)' }}
                                />
                                {/* Grid overlay */}
                                <div style={{
                                    position: 'absolute', inset: 0,
                                    backgroundImage: 'linear-gradient(rgba(0, 240, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.1) 1px, transparent 1px)',
                                    backgroundSize: '20px 20px',
                                }} />
                                {/* Scanning bar */}
                                <div style={{
                                    position: 'absolute', left: 0, right: 0, height: '2px',
                                    background: 'var(--neon-cyan)',
                                    boxShadow: '0 0 10px var(--neon-cyan)',
                                    animation: 'scanLine 1.5s linear infinite',
                                }} />
                            </div>
                        )}

                        {/* Animated scanning dots */}
                        <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                            {[0, 1, 2, 3, 4].map(i => (
                                <div
                                    key={i}
                                    style={{
                                        width: '6px',
                                        height: '6px',
                                        borderRadius: '50%',
                                        background: `linear-gradient(135deg, var(--neon-cyan), var(--neon-purple))`,
                                        animation: `breathe 1.5s ease-in-out ${i * 0.2}s infinite`,
                                    }}
                                />
                            ))}
                        </div>

                        {/* Fun facts while loading */}
                        <div style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '12px',
                            color: 'var(--text-dim)',
                            letterSpacing: '1px',
                            textAlign: 'center',
                            maxWidth: '350px',
                            fontStyle: 'italic',
                            marginTop: '4px',
                        }}>
                            ✦ Did you know? Palmistry has been practiced for over 5,000 years across various cultures.
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // ============ ERROR STATE ============
    if (error) {
        return (
            <div
                className="step-container"
                style={{
                    opacity: isVisible ? 1 : 0,
                    transition: 'opacity 0.8s',
                    width: '100%',
                    maxWidth: '580px',
                }}
            >
                <div className="glass-card glass-card-glow" style={{ padding: '52px 44px', textAlign: 'center' }}>
                    <div style={{
                        fontSize: '72px',
                        marginBottom: '24px',
                        filter: 'drop-shadow(0 0 20px rgba(255, 45, 149, 0.4))',
                    }}>⚠️</div>
                    <h3
                        className="heading-display"
                        style={{ fontSize: '20px', color: 'var(--neon-pink)', marginBottom: '14px' }}
                    >
                        READING FAILED
                    </h3>
                    <p
                        style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '15px',
                            color: 'var(--text-secondary)',
                            marginBottom: '32px',
                            lineHeight: '1.7',
                            maxWidth: '400px',
                            margin: '0 auto 32px',
                        }}
                    >
                        {error}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="btn-neon btn-neon-cyan" onClick={onRetake}>
                            <span>📸</span> Retake Photo
                        </button>
                        <button className="btn-neon btn-neon-purple" onClick={onReset}>
                            <span>🔄</span> Start Over
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    if (!reading) return null

    const handleLanguageSwitch = (lang) => {
        stopSpeech()
        setSelectedLang(lang)
        if (lang !== currentLanguage && onTranslate) {
            onTranslate(lang)
        }
    }

    // ============ READING RESULT ============
    return (
        <div
            className="step-container"
            style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.8s ease-out',
                width: '100%',
                maxWidth: '800px',
            }}
        >
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <img
                    src="/logo.png"
                    alt="PalmVisionAI"
                    style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '24px',
                        marginBottom: '24px',
                        filter: 'drop-shadow(0 0 40px rgba(168, 85, 247, 0.4))',
                        animation: 'float 4s ease-in-out infinite',
                    }}
                />
                <h2
                    className="heading-display gradient-text-cosmic"
                    style={{ fontSize: '32px', marginBottom: '10px' }}
                >
                    {selectedLang === 'hindi' ? 'आपका हस्तरेखा पठन' : 'YOUR PALM READING'}
                </h2>
                <p
                    style={{
                        fontFamily: 'var(--font-ui)',
                        fontSize: '15px',
                        color: 'var(--text-muted)',
                        letterSpacing: '2px',
                    }}
                >
                    {selectedLang === 'hindi'
                        ? <>AI Oracle का व्यक्तिगत विश्लेषण <strong style={{ color: 'var(--neon-cyan)' }}>{userData.name}</strong> के लिए</>
                        : <>AI Oracle's personalized analysis for <strong style={{ color: 'var(--neon-cyan)' }}>{userData.name}</strong></>
                    }
                </p>

                {/* Language Toggle */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginTop: '20px',
                    marginBottom: '8px',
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
                            style={{
                                padding: '10px 24px',
                                borderRadius: '12px',
                                border: 'none',
                                cursor: 'pointer',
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
                            }}
                        >
                            🇬🇧 ENGLISH
                        </button>
                        <button
                            onClick={() => handleLanguageSwitch('hindi')}
                            style={{
                                padding: '10px 24px',
                                borderRadius: '12px',
                                border: 'none',
                                cursor: 'pointer',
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
                            }}
                        >
                            🇮🇳 हिंदी
                        </button>
                    </div>
                </div>

                {/* User info badges */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '12px',
                        marginTop: '20px',
                        flexWrap: 'wrap',
                    }}
                >
                    <div className="info-badge">👤 {userData.name}</div>
                    <div className="info-badge">🎂 Age: {userData.age}</div>
                    <div className="info-badge" style={{
                        background: userData.gender === 'male'
                            ? 'rgba(0, 240, 255, 0.06)'
                            : 'rgba(255, 45, 149, 0.06)',
                        borderColor: userData.gender === 'male'
                            ? 'rgba(0, 240, 255, 0.12)'
                            : 'rgba(255, 45, 149, 0.12)',
                        color: userData.gender === 'male'
                            ? 'var(--neon-cyan)'
                            : 'var(--neon-pink)',
                    }}>
                        {userData.gender === 'male' ? '♂️ Male' : '♀️ Female'}
                    </div>
                    <div className="info-badge" style={{
                        background: 'rgba(255, 215, 0, 0.06)',
                        borderColor: 'rgba(255, 215, 0, 0.12)',
                        color: 'var(--neon-gold)',
                    }}>
                        📅 {new Date(userData.dob.replace(/-/g, '/')).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                </div>
            </div>

            {/* Main reading card */}
            <div className="glass-card glass-card-glow" style={{ marginBottom: '28px', overflow: 'hidden' }}>
                {/* Captured image header with Palm Line Overlay */}
                {userData.capturedImage && (
                    <div
                        style={{
                            width: '100%',
                            height: '280px',
                            overflow: 'hidden',
                            position: 'relative',
                        }}
                    >
                        <img
                            src={userData.capturedImage}
                            alt="Analyzed palm"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                filter: 'brightness(0.6) saturate(0.9) contrast(1.1)',
                            }}
                        />

                        {/* ===== PALM LINE OVERLAY ===== */}
                        {showPalmLines && (
                            <svg
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    pointerEvents: 'none',
                                    animation: 'fadeIn 1s ease-out',
                                }}
                                viewBox="0 0 400 280"
                                preserveAspectRatio="xMidYMid slice"
                            >
                                <defs>
                                    <filter id="glow">
                                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                                        <feMerge>
                                            <feMergeNode in="coloredBlur" />
                                            <feMergeNode in="SourceGraphic" />
                                        </feMerge>
                                    </filter>
                                    <filter id="glowStrong">
                                        <feGaussianBlur stdDeviation="5" result="coloredBlur" />
                                        <feMerge>
                                            <feMergeNode in="coloredBlur" />
                                            <feMergeNode in="SourceGraphic" />
                                        </feMerge>
                                    </filter>
                                </defs>

                                {/* Heart Line — red/pink, curves across upper palm */}
                                <path
                                    d="M 90 95 Q 140 75 180 80 Q 220 85 260 78 Q 295 72 320 85"
                                    fill="none"
                                    stroke="#ff2d95"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeDasharray="6 3"
                                    filter="url(#glow)"
                                    opacity="0.85"
                                >
                                    <animate attributeName="stroke-dashoffset" from="18" to="0" dur="3s" repeatCount="indefinite" />
                                </path>
                                <text x="325" y="88" fill="#ff2d95" fontSize="9" fontFamily="var(--font-display)" letterSpacing="1.5" filter="url(#glow)" opacity="0.9">HEART</text>

                                {/* Head Line — cyan/blue, middle of palm */}
                                <path
                                    d="M 100 130 Q 150 125 190 132 Q 230 140 270 135 Q 300 130 325 140"
                                    fill="none"
                                    stroke="#00f0ff"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeDasharray="6 3"
                                    filter="url(#glow)"
                                    opacity="0.85"
                                >
                                    <animate attributeName="stroke-dashoffset" from="18" to="0" dur="3.5s" repeatCount="indefinite" />
                                </path>
                                <text x="330" y="143" fill="#00f0ff" fontSize="9" fontFamily="var(--font-display)" letterSpacing="1.5" filter="url(#glow)" opacity="0.9">HEAD</text>

                                {/* Life Line — green, curves around thumb area */}
                                <path
                                    d="M 150 70 Q 125 100 115 140 Q 105 175 110 210 Q 115 235 130 255"
                                    fill="none"
                                    stroke="#00ff88"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeDasharray="6 3"
                                    filter="url(#glow)"
                                    opacity="0.85"
                                >
                                    <animate attributeName="stroke-dashoffset" from="18" to="0" dur="4s" repeatCount="indefinite" />
                                </path>
                                <text x="135" y="258" fill="#00ff88" fontSize="9" fontFamily="var(--font-display)" letterSpacing="1.5" filter="url(#glow)" opacity="0.9">LIFE</text>

                                {/* Fate Line — gold/purple, vertical center */}
                                <path
                                    d="M 210 250 Q 205 210 200 175 Q 195 140 192 110 Q 190 90 195 70"
                                    fill="none"
                                    stroke="#ffd700"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeDasharray="5 4"
                                    filter="url(#glow)"
                                    opacity="0.75"
                                >
                                    <animate attributeName="stroke-dashoffset" from="18" to="0" dur="4.5s" repeatCount="indefinite" />
                                </path>
                                <text x="198" y="66" fill="#ffd700" fontSize="9" fontFamily="var(--font-display)" letterSpacing="1.5" filter="url(#glow)" opacity="0.9">FATE</text>

                                {/* Sun Line — subtle orange */}
                                <path
                                    d="M 250 240 Q 248 200 252 170 Q 255 145 260 120"
                                    fill="none"
                                    stroke="#ff8c00"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeDasharray="4 4"
                                    filter="url(#glow)"
                                    opacity="0.6"
                                >
                                    <animate attributeName="stroke-dashoffset" from="16" to="0" dur="5s" repeatCount="indefinite" />
                                </path>
                                <text x="264" y="118" fill="#ff8c00" fontSize="8" fontFamily="var(--font-display)" letterSpacing="1" filter="url(#glow)" opacity="0.7">SUN</text>
                            </svg>
                        )}

                        {/* Multi-layer gradient overlay */}
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: `
                                linear-gradient(180deg, rgba(5, 5, 16, 0.2) 0%, transparent 30%, rgba(5, 5, 16, 0.9) 100%),
                                linear-gradient(135deg, rgba(0, 240, 255, 0.03) 0%, transparent 50%)
                            `,
                            pointerEvents: 'none',
                        }} />

                        {/* Toggle palm lines button */}
                        <button
                            onClick={() => setShowPalmLines(prev => !prev)}
                            style={{
                                position: 'absolute',
                                top: '14px',
                                right: '14px',
                                padding: '6px 14px',
                                borderRadius: '10px',
                                background: showPalmLines
                                    ? 'rgba(0, 240, 255, 0.15)'
                                    : 'rgba(255, 255, 255, 0.06)',
                                border: `1px solid ${showPalmLines ? 'rgba(0, 240, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
                                color: showPalmLines ? 'var(--neon-cyan)' : 'var(--text-dim)',
                                cursor: 'pointer',
                                fontFamily: 'var(--font-display)',
                                fontSize: '10px',
                                letterSpacing: '2px',
                                zIndex: 5,
                                transition: 'all 0.3s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                            }}
                        >
                            <span style={{ fontSize: '12px' }}>✋</span>
                            {showPalmLines ? 'LINES ON' : 'LINES OFF'}
                        </button>

                        {/* Bottom info bar */}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: '16px',
                                left: '20px',
                                right: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                zIndex: 5,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: 'var(--neon-green)',
                                    boxShadow: '0 0 10px var(--neon-green)',
                                    animation: 'pulse 2s infinite',
                                }} />
                                <span style={{
                                    fontFamily: 'var(--font-display)',
                                    fontSize: '11px',
                                    letterSpacing: '3px',
                                    color: 'var(--neon-cyan)',
                                    textShadow: '0 0 10px rgba(0, 240, 255, 0.5)',
                                }}>
                                    BIOMETRIC SCAN COMPLETE
                                </span>
                            </div>

                            {/* Palm line legend */}
                            {showPalmLines && (
                                <div style={{
                                    display: 'flex',
                                    gap: '12px',
                                    alignItems: 'center',
                                }}>
                                    {[
                                        { color: '#ff2d95', label: 'Heart' },
                                        { color: '#00f0ff', label: 'Head' },
                                        { color: '#00ff88', label: 'Life' },
                                        { color: '#ffd700', label: 'Fate' },
                                    ].map(line => (
                                        <div key={line.label} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            fontFamily: 'var(--font-ui)',
                                            fontSize: '9px',
                                            letterSpacing: '1px',
                                            color: line.color,
                                            textShadow: `0 0 8px ${line.color}60`,
                                        }}>
                                            <div style={{
                                                width: '12px',
                                                height: '2px',
                                                background: line.color,
                                                borderRadius: '1px',
                                                boxShadow: `0 0 6px ${line.color}`,
                                            }} />
                                            {line.label}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Reading sections */}
                <div style={{ padding: '36px' }}>
                    {sections.map((section, idx) => (
                        <div
                            key={idx}
                            className="result-category"
                            style={{
                                opacity: idx < revealedSections ? 1 : 0,
                                transform: idx < revealedSections ? 'translateY(0) translateX(0)' : 'translateY(20px) translateX(-10px)',
                                transition: `all 0.5s ease-out ${idx * 0.05}s`,
                                borderLeft: `3px solid ${sectionColors[idx % sectionColors.length]}`,
                            }}
                        >
                            <div
                                className="result-category-title"
                                style={{
                                    color: sectionColors[idx % sectionColors.length],
                                }}
                            >
                                <span style={{
                                    fontSize: '18px',
                                    filter: `drop-shadow(0 0 6px ${sectionColors[idx % sectionColors.length]})`,
                                }}>
                                    {sectionIcons[idx % sectionIcons.length]}
                                </span>
                                {section.title}
                            </div>
                            <div className="result-category-content">
                                {section.content.split('\n').map((line, i) => (
                                    <p key={i} style={{ marginBottom: line ? '8px' : '0' }}>
                                        {line}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* ============ READ ALOUD PANEL ============ */}
                    <div style={{
                        marginTop: '32px',
                        padding: '24px',
                        background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.06), rgba(0, 240, 255, 0.04))',
                        border: '1px solid rgba(168, 85, 247, 0.12)',
                        borderRadius: '20px',
                        position: 'relative',
                        overflow: 'hidden',
                    }}>
                        {/* Subtle glow background */}
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'radial-gradient(ellipse at center, rgba(168, 85, 247, 0.05) 0%, transparent 70%)',
                            pointerEvents: 'none',
                        }} />

                        {/* Header */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            marginBottom: '18px',
                            position: 'relative',
                        }}>
                            <span style={{
                                fontSize: '16px',
                                filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.5))',
                            }}>🎙️</span>
                            <span style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: '13px',
                                letterSpacing: '3px',
                                color: 'var(--neon-purple)',
                                textShadow: '0 0 10px rgba(168, 85, 247, 0.4)',
                            }}>
                                {selectedLang === 'hindi' ? 'पढ़कर सुनाएं' : 'LISTEN TO YOUR READING'}
                            </span>
                        </div>

                        {/* Sound Wave Visualization */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '3px',
                            height: '40px',
                            marginBottom: '18px',
                            position: 'relative',
                        }}>
                            {Array.from({ length: 24 }).map((_, i) => (
                                <div
                                    key={i}
                                    style={{
                                        width: '3px',
                                        borderRadius: '3px',
                                        background: speechState === 'speaking'
                                            ? `linear-gradient(to top, var(--neon-cyan), var(--neon-purple))`
                                            : 'rgba(168, 85, 247, 0.15)',
                                        height: speechState === 'speaking'
                                            ? `${12 + Math.sin(Date.now() / 200 + i * 0.8) * 14 + Math.random() * 8}px`
                                            : speechState === 'paused'
                                                ? `${8 + Math.sin(i * 0.5) * 6}px`
                                                : '4px',
                                        transition: speechState === 'speaking' ? 'none' : 'all 0.4s ease',
                                        animation: speechState === 'speaking'
                                            ? `soundWave 0.${3 + (i % 5)}s ease-in-out ${i * 0.05}s infinite alternate`
                                            : 'none',
                                        boxShadow: speechState === 'speaking'
                                            ? '0 0 6px rgba(0, 240, 255, 0.3)'
                                            : 'none',
                                    }}
                                />
                            ))}
                        </div>

                        {/* Progress Bar */}
                        {speechState !== 'idle' && (
                            <div style={{
                                width: '100%',
                                height: '3px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                borderRadius: '3px',
                                marginBottom: '16px',
                                overflow: 'hidden',
                                position: 'relative',
                            }}>
                                <div style={{
                                    width: `${speechProgress}%`,
                                    height: '100%',
                                    background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-purple))',
                                    borderRadius: '3px',
                                    transition: 'width 0.1s linear',
                                    boxShadow: '0 0 10px rgba(168, 85, 247, 0.4)',
                                }} />
                            </div>
                        )}

                        {/* Controls */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px',
                            position: 'relative',
                        }}>
                            {/* Play / Pause Button */}
                            <button
                                onClick={handleReadAloud}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    padding: '14px 32px',
                                    borderRadius: '14px',
                                    border: '1px solid rgba(168, 85, 247, 0.25)',
                                    background: speechState === 'idle'
                                        ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(0, 240, 255, 0.08))'
                                        : speechState === 'speaking'
                                            ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(168, 85, 247, 0.12))'
                                            : 'linear-gradient(135deg, rgba(255, 215, 0, 0.12), rgba(168, 85, 247, 0.08))',
                                    color: speechState === 'idle'
                                        ? 'var(--neon-purple)'
                                        : speechState === 'speaking'
                                            ? 'var(--neon-cyan)'
                                            : 'var(--neon-gold)',
                                    cursor: 'pointer',
                                    fontFamily: 'var(--font-display)',
                                    fontSize: '13px',
                                    letterSpacing: '2px',
                                    transition: 'all 0.3s ease',
                                    boxShadow: speechState !== 'idle'
                                        ? '0 0 20px rgba(168, 85, 247, 0.15)'
                                        : '0 4px 15px rgba(0, 0, 0, 0.2)',
                                    animation: speechState === 'speaking' ? 'breathe 2s ease-in-out infinite' : 'none',
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'scale(1.03)'
                                    e.currentTarget.style.boxShadow = '0 0 25px rgba(168, 85, 247, 0.3)'
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'scale(1)'
                                    e.currentTarget.style.boxShadow = speechState !== 'idle'
                                        ? '0 0 20px rgba(168, 85, 247, 0.15)'
                                        : '0 4px 15px rgba(0, 0, 0, 0.2)'
                                }}
                            >
                                <span style={{ fontSize: '18px' }}>
                                    {speechState === 'idle' ? '🔊' : speechState === 'speaking' ? '⏸️' : '▶️'}
                                </span>
                                {speechState === 'idle'
                                    ? (selectedLang === 'hindi' ? 'सुनें' : 'READ ALOUD')
                                    : speechState === 'speaking'
                                        ? (selectedLang === 'hindi' ? 'रोकें' : 'PAUSE')
                                        : (selectedLang === 'hindi' ? 'जारी रखें' : 'RESUME')
                                }
                            </button>

                            {/* Stop Button — only visible when speaking or paused */}
                            {speechState !== 'idle' && (
                                <button
                                    onClick={stopSpeech}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        padding: '14px 24px',
                                        borderRadius: '14px',
                                        border: '1px solid rgba(255, 45, 149, 0.2)',
                                        background: 'linear-gradient(135deg, rgba(255, 45, 149, 0.08), rgba(255, 45, 149, 0.04))',
                                        color: 'var(--neon-pink)',
                                        cursor: 'pointer',
                                        fontFamily: 'var(--font-display)',
                                        fontSize: '13px',
                                        letterSpacing: '2px',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                                        animation: 'fadeInUp 0.3s ease-out both',
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.transform = 'scale(1.03)'
                                        e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 45, 149, 0.2)'
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.transform = 'scale(1)'
                                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)'
                                    }}
                                >
                                    <span style={{ fontSize: '16px' }}>⏹️</span>
                                    {selectedLang === 'hindi' ? 'बंद करें' : 'STOP'}
                                </button>
                            )}
                        </div>

                        {/* Status Text */}
                        <div style={{
                            textAlign: 'center',
                            marginTop: '12px',
                            fontFamily: 'var(--font-ui)',
                            fontSize: '11px',
                            color: 'var(--text-dim)',
                            letterSpacing: '1.5px',
                            position: 'relative',
                        }}>
                            {speechState === 'speaking' && (
                                <span style={{ color: 'var(--neon-cyan)' }}>
                                    ● {selectedLang === 'hindi' ? 'AI Oracle बोल रहा है...' : 'AI Oracle is speaking...'}
                                </span>
                            )}
                            {speechState === 'paused' && (
                                <span style={{ color: 'var(--neon-gold)' }}>
                                    ◆ {selectedLang === 'hindi' ? 'रुका हुआ' : 'Paused'}
                                </span>
                            )}
                            {speechState === 'idle' && (
                                <span>
                                    {selectedLang === 'hindi'
                                        ? '✦ अपने पूरे हस्तरेखा पठन को सुनने के लिए क्लिक करें'
                                        : '✦ Click to hear your complete palm reading aloud'
                                    }
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div
                style={{
                    display: 'flex',
                    gap: '16px',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    animation: 'fadeInUp 0.6s ease-out 0.5s both',
                }}
            >
                <button className="btn-neon btn-neon-purple" onClick={onRetake}>
                    <span>📸</span> New Scan
                </button>
                {onDownloadPDF && (
                    <button
                        className="btn-neon"
                        onClick={onDownloadPDF}
                        style={{
                            background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.08), rgba(255, 140, 0, 0.06))',
                            border: '1px solid rgba(255, 215, 0, 0.2)',
                            color: 'var(--neon-gold)',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 215, 0, 0.2)'
                            e.currentTarget.style.borderColor = 'rgba(255, 215, 0, 0.4)'
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.boxShadow = 'none'
                            e.currentTarget.style.borderColor = 'rgba(255, 215, 0, 0.2)'
                        }}
                    >
                        <span>📄</span> Download PDF
                    </button>
                )}
                <button className="btn-neon btn-neon-cyan" onClick={onReset}>
                    <span>🔄</span> Start Over
                </button>
            </div>

            {/* Disclaimer */}
            <div
                style={{
                    textAlign: 'center',
                    marginTop: '40px',
                    maxWidth: '520px',
                    margin: '40px auto 0',
                }}
            >
                {/* Cosmic Profile: Numerology & Astrology */}
                <CosmicProfile userData={userData} isVisible={!isLoading && !!reading} />

                <div className="section-divider" style={{ marginBottom: '20px' }} />
                <p style={{
                    fontFamily: 'var(--font-ui)',
                    fontSize: '12px',
                    color: 'var(--text-dim)',
                    letterSpacing: '1px',
                    lineHeight: '1.6',
                }}>
                    ⚡ This reading is generated by AI for entertainment and self-reflection.
                    Palmistry is an ancient art interpreted through modern technology.
                </p>
            </div>
        </div>
    )
}
