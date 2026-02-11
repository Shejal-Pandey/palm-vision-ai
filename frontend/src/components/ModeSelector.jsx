import React, { useState, useEffect, useRef } from 'react'

const FLOATING_SYMBOLS = ['✦', '⚝', '☽', '✧', '⟡', '◇', '✹', '⊹']

function FloatingSymbol({ delay, left }) {
    return (
        <div
            className="mode-floating-symbol"
            style={{
                left: `${left}%`,
                animationDelay: `${delay}s`,
                animationDuration: `${8 + Math.random() * 6}s`,
            }}
        >
            {FLOATING_SYMBOLS[Math.floor(Math.random() * FLOATING_SYMBOLS.length)]}
        </div>
    )
}

export default function ModeSelector({ onSelectMode }) {
    const [hoveredMode, setHoveredMode] = useState(null)
    const [loaded, setLoaded] = useState(false)
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
    const containerRef = useRef(null)

    useEffect(() => {
        const t = setTimeout(() => setLoaded(true), 100)
        return () => clearTimeout(t)
    }, [])

    const handleMouseMove = (e) => {
        if (!containerRef.current) return
        const rect = containerRef.current.getBoundingClientRect()
        setMousePos({
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        })
    }

    const modes = [
        {
            id: 'solo',
            icon: '🔮',
            title: 'SOLO READING',
            subtitle: 'Personal Palm Analysis',
            description: 'Discover your destiny through the ancient art of palmistry. Our AI Oracle deciphers your life line, heart line, head line, and fate line to reveal your cosmic blueprint.',
            features: ['Life Path Analysis', 'Career Insights', 'Love & Relationships', 'Health Forecast'],
            gradient: 'linear-gradient(135deg, rgba(0, 240, 255, 0.08), rgba(168, 85, 247, 0.06))',
            borderColor: 'rgba(0, 240, 255, 0.2)',
            hoverBorder: 'rgba(0, 240, 255, 0.5)',
            accentColor: 'var(--neon-cyan)',
            glowColor: 'rgba(0, 240, 255, 0.15)',
            featureIcon: '✦',
        },
        {
            id: 'compatibility',
            icon: '💕',
            title: 'COMPATIBILITY',
            subtitle: 'Soul Bond Reading',
            description: 'Scan two palms and uncover your cosmic connection. The AI Oracle analyzes both palms together to reveal your love compatibility, emotional harmony, and shared destiny.',
            features: ['Love Compatibility', 'Trust Analysis', 'Passion Score', 'Destiny Alignment'],
            gradient: 'linear-gradient(135deg, rgba(255, 45, 149, 0.08), rgba(168, 85, 247, 0.06))',
            borderColor: 'rgba(255, 45, 149, 0.2)',
            hoverBorder: 'rgba(255, 45, 149, 0.5)',
            accentColor: 'var(--neon-pink)',
            glowColor: 'rgba(255, 45, 149, 0.15)',
            featureIcon: '♡',
        },
    ]

    return (
        <div
            ref={containerRef}
            className="mode-selector-container"
            onMouseMove={handleMouseMove}
            style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease' }}
        >
            {/* Floating Mystic Symbols */}
            <div className="mode-symbols-layer">
                {Array.from({ length: 12 }).map((_, i) => (
                    <FloatingSymbol key={i} delay={i * 1.2} left={5 + (i * 8) % 90} />
                ))}
            </div>

            {/* Cosmic Glow Follow Cursor */}
            <div
                className="mode-cursor-glow"
                style={{
                    left: `${50 + mousePos.x * 30}%`,
                    top: `${50 + mousePos.y * 30}%`,
                }}
            />

            {/* Header */}
            <div className="mode-header" style={{
                animation: loaded ? 'fadeInUp 0.8s ease-out' : 'none',
            }}>
                <div className="mode-logo-ring">
                    <div className="mode-logo-inner">
                        <span className="mode-logo-icon">🖐</span>
                    </div>
                </div>
                <h1 className="mode-title">
                    <span className="mode-title-main">Choose Your</span>
                    <span className="mode-title-accent gradient-text-cosmic">Reading Mode</span>
                </h1>
                <p className="mode-description">
                    The AI Oracle awaits. Select your cosmic journey below.
                </p>
            </div>

            {/* Mode Cards */}
            <div className="mode-cards-grid">
                {modes.map((mode, index) => (
                    <div
                        key={mode.id}
                        className={`mode-card ${hoveredMode === mode.id ? 'mode-card-hovered' : ''}`}
                        style={{
                            background: mode.gradient,
                            borderColor: hoveredMode === mode.id ? mode.hoverBorder : mode.borderColor,
                            boxShadow: hoveredMode === mode.id
                                ? `0 20px 60px rgba(0,0,0,0.4), 0 0 80px ${mode.glowColor}, 0 0 120px ${mode.glowColor}`
                                : '0 10px 40px rgba(0,0,0,0.3)',
                            animation: loaded ? `fadeInUp 0.8s ease-out ${0.3 + index * 0.15}s both` : 'none',
                            transform: hoveredMode === mode.id
                                ? `translateY(-8px) scale(1.02) perspective(1000px) rotateX(${mousePos.y * -2}deg) rotateY(${mousePos.x * 2}deg)`
                                : 'translateY(0) scale(1)',
                        }}
                        onClick={() => onSelectMode(mode.id)}
                        onMouseEnter={() => setHoveredMode(mode.id)}
                        onMouseLeave={() => setHoveredMode(null)}
                    >
                        {/* Card glow edge */}
                        <div className="mode-card-edge" style={{
                            background: `linear-gradient(135deg, transparent, ${mode.glowColor}, transparent)`,
                            opacity: hoveredMode === mode.id ? 1 : 0,
                        }} />

                        {/* Animated border ring */}
                        <div className="mode-card-border-glow" style={{
                            borderColor: mode.accentColor,
                            opacity: hoveredMode === mode.id ? 0.6 : 0,
                        }} />

                        {/* Icon */}
                        <div className="mode-card-icon" style={{
                            filter: hoveredMode === mode.id
                                ? `drop-shadow(0 0 20px ${mode.glowColor})`
                                : 'none',
                        }}>
                            {mode.icon}
                        </div>

                        {/* Title */}
                        <div className="mode-card-title" style={{ color: mode.accentColor }}>
                            {mode.title}
                        </div>
                        <div className="mode-card-subtitle">{mode.subtitle}</div>

                        {/* Divider */}
                        <div className="mode-card-divider" style={{
                            background: `linear-gradient(90deg, transparent, ${mode.borderColor}, transparent)`,
                        }} />

                        {/* Description */}
                        <div className="mode-card-desc">{mode.description}</div>

                        {/* Features */}
                        <div className="mode-card-features">
                            {mode.features.map((feat, i) => (
                                <div
                                    key={i}
                                    className="mode-card-feature"
                                    style={{
                                        borderColor: hoveredMode === mode.id
                                            ? mode.borderColor
                                            : 'rgba(255,255,255,0.04)',
                                        transitionDelay: `${i * 0.05}s`,
                                    }}
                                >
                                    <span className="mode-feature-icon" style={{ color: mode.accentColor }}>
                                        {mode.featureIcon}
                                    </span>
                                    {feat}
                                </div>
                            ))}
                        </div>

                        {/* CTA */}
                        <button
                            className="mode-card-cta"
                            style={{
                                borderColor: hoveredMode === mode.id ? mode.hoverBorder : mode.borderColor,
                                color: mode.accentColor,
                                background: hoveredMode === mode.id
                                    ? mode.gradient
                                    : 'transparent',
                            }}
                        >
                            <span className="mode-cta-text">BEGIN {mode.id === 'solo' ? 'READING' : 'ANALYSIS'}</span>
                            <span className="mode-cta-arrow">→</span>
                        </button>
                    </div>
                ))}
            </div>

            {/* Bottom Sparkle */}
            <div className="mode-bottom-sparkle" style={{
                animation: loaded ? 'fadeIn 1.5s ease-out 0.8s both' : 'none',
            }}>
                <span className="mode-sparkle-dot" />
                <span className="mode-sparkle-text">Powered by AI Oracle • Ancient Wisdom meets Modern Technology</span>
                <span className="mode-sparkle-dot" />
            </div>
        </div>
    )
}
