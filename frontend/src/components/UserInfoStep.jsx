import React, { useState, useEffect, useRef } from 'react'

export default function UserInfoStep({ onSubmit, initialData }) {
    const [name, setName] = useState(initialData?.name || '')
    const [age, setAge] = useState(initialData?.age || '')
    const [dob, setDob] = useState(initialData?.dob || '')
    const [isVisible, setIsVisible] = useState(false)
    const [typedTitle, setTypedTitle] = useState('')
    const fullTitle = 'PalmVisionAI'
    const containerRef = useRef(null)

    useEffect(() => {
        const t = setTimeout(() => setIsVisible(true), 100)
        return () => clearTimeout(t)
    }, [])

    // Typing effect for title
    useEffect(() => {
        let i = 0
        const interval = setInterval(() => {
            if (i <= fullTitle.length) {
                setTypedTitle(fullTitle.slice(0, i))
                i++
            } else {
                clearInterval(interval)
            }
        }, 100)
        return () => clearInterval(interval)
    }, [])

    const isValid = name.trim() && age && dob

    const handleSubmit = (e) => {
        e.preventDefault()
        if (isValid) {
            onSubmit({ name: name.trim(), age, dob })
        }
    }

    return (
        <div
            ref={containerRef}
            className="step-container"
            style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
                transition: 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                width: '100%',
                maxWidth: '580px',
            }}
        >
            {/* Hero Section */}
            <div style={{ textAlign: 'center', marginBottom: '52px' }}>
                {/* Animated palm icon with glow */}
                <div className="hand-silhouette" style={{ marginBottom: '8px' }}>
                    <img
                        src="/logo.png"
                        alt="PalmVisionAI"
                        style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: '20px',
                            objectFit: 'cover',
                            filter: 'drop-shadow(0 0 20px rgba(168, 85, 247, 0.5))',
                            animation: 'floatSlow 4s ease-in-out infinite',
                        }}
                    />
                </div>

                {/* Typing title */}
                <h1
                    className="heading-display"
                    style={{
                        fontSize: '40px',
                        marginBottom: '14px',
                        marginTop: '12px',
                        minHeight: '50px',
                    }}
                >
                    <span className="gradient-text-cosmic">{typedTitle}</span>
                    <span className="typing-cursor" />
                </h1>

                <p
                    style={{
                        fontFamily: 'var(--font-ui)',
                        fontSize: '17px',
                        color: 'var(--text-secondary)',
                        letterSpacing: '2px',
                        opacity: isVisible ? 1 : 0,
                        transition: 'opacity 1s 0.5s',
                    }}
                >
                    Unlock the secrets written in your palm
                </p>

                {/* Mystical separator */}
                <div className="mystical-separator" style={{ maxWidth: '300px', margin: '24px auto 0' }}>
                    <span style={{ color: 'var(--neon-gold)', fontSize: '14px' }}>✦ ✧ ✦</span>
                </div>
            </div>

            {/* Form Card */}
            <div
                className="glass-card glass-card-glow"
                style={{
                    padding: '44px',
                    animation: 'fadeInUp 0.8s ease-out 0.3s both',
                }}
            >
                {/* Card header */}
                <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                    <h2
                        className="heading-display"
                        style={{
                            fontSize: '15px',
                            color: 'var(--neon-cyan)',
                            marginBottom: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px',
                        }}
                    >
                        <span style={{ fontSize: '16px' }}>✦</span>
                        Enter Your Details
                        <span style={{ fontSize: '16px' }}>✦</span>
                    </h2>
                    <p style={{
                        fontFamily: 'var(--font-ui)',
                        fontSize: '13px',
                        color: 'var(--text-muted)',
                        letterSpacing: '1px',
                    }}>
                        Your personal details help personalize the reading
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label" htmlFor="user-name">
                            <span className="label-icon">👤</span>
                            Full Name
                        </label>
                        <input
                            id="user-name"
                            className="glass-input"
                            type="text"
                            placeholder="Enter your full name..."
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="user-age">
                                <span className="label-icon">🎂</span>
                                Age
                            </label>
                            <input
                                id="user-age"
                                className="glass-input"
                                type="number"
                                min="1"
                                max="120"
                                placeholder="Your age"
                                value={age}
                                onChange={(e) => setAge(e.target.value)}
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="user-dob">
                                <span className="label-icon">📅</span>
                                Date of Birth
                            </label>
                            <input
                                id="user-dob"
                                className="glass-input"
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Submit */}
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <button
                            type="submit"
                            className={`btn-neon ${isValid ? 'btn-gradient' : 'btn-neon-cyan'} btn-large`}
                            disabled={!isValid}
                            style={{
                                width: '100%',
                                position: 'relative',
                            }}
                        >
                            <span style={{ fontSize: '18px' }}>🔮</span>
                            <span>Begin Your Reading</span>
                            <span style={{ fontSize: '16px' }}>→</span>
                        </button>
                    </div>
                </form>

                {/* Bottom features */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '12px',
                        marginTop: '28px',
                        flexWrap: 'wrap',
                    }}
                >
                    <div className="info-badge" style={{ animation: 'fadeInUp 0.5s ease-out 0.6s both' }}>
                        🤖 AI Powered
                    </div>
                    <div className="info-badge" style={{ animation: 'fadeInUp 0.5s ease-out 0.75s both' }}>
                        🔒 Private & Secure
                    </div>
                    <div className="info-badge" style={{ animation: 'fadeInUp 0.5s ease-out 0.9s both' }}>
                        ✨ Instant Analysis
                    </div>
                </div>
            </div>

            {/* Bottom mystical quote */}
            <div
                style={{
                    textAlign: 'center',
                    marginTop: '32px',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '13px',
                    color: 'var(--text-dim)',
                    letterSpacing: '1px',
                    fontStyle: 'italic',
                    animation: 'fadeIn 1s ease-out 1.2s both',
                }}
            >
                "The palm is a map of your past, present, and future."
            </div>
        </div>
    )
}
