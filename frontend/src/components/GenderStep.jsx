import React, { useState, useEffect } from 'react'

export default function GenderStep({ onSelect }) {
    const [isVisible, setIsVisible] = useState(false)
    const [selected, setSelected] = useState(null)
    const [hovered, setHovered] = useState(null)

    useEffect(() => {
        const t = setTimeout(() => setIsVisible(true), 100)
        return () => clearTimeout(t)
    }, [])

    const handleSelect = (gender) => {
        setSelected(gender)
        setTimeout(() => onSelect(gender), 600)
    }

    return (
        <div
            className="step-container"
            style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
                transition: 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                width: '100%',
                maxWidth: '700px',
                textAlign: 'center',
            }}
        >
            {/* Title */}
            <div style={{ marginBottom: '52px' }}>
                <div style={{ fontSize: '42px', marginBottom: '16px' }}>☽ ☀ ☾</div>
                <h2
                    className="heading-display"
                    style={{ fontSize: '30px', color: 'var(--text-primary)', marginBottom: '14px' }}
                >
                    SELECT YOUR <span className="gradient-text">IDENTITY</span>
                </h2>
                <p
                    style={{
                        fontFamily: 'var(--font-ui)',
                        fontSize: '16px',
                        color: 'var(--text-secondary)',
                        letterSpacing: '1px',
                        maxWidth: '480px',
                        margin: '0 auto',
                        lineHeight: '1.6',
                    }}
                >
                    In palmistry, the dominant reading hand differs between genders.
                    This determines which palm reveals your
                    <span style={{ color: 'var(--neon-gold)' }}> destiny</span>.
                </p>
            </div>

            {/* Gender Cards */}
            <div
                style={{
                    display: 'flex',
                    gap: '36px',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                }}
            >
                {/* Male Card */}
                <div
                    className={`glass-card gender-card gender-card-male ${selected === 'male' ? 'selected' : ''}`}
                    onClick={() => handleSelect('male')}
                    onMouseEnter={() => setHovered('male')}
                    onMouseLeave={() => setHovered(null)}
                    role="button"
                    tabIndex={0}
                    id="gender-male"
                    style={{
                        animation: 'slideInFromLeft 0.6s ease-out 0.2s both',
                    }}
                >
                    {/* Glow effect on hover */}
                    {(hovered === 'male' || selected === 'male') && (
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: 'inherit',
                                background: 'radial-gradient(circle at center, rgba(0, 240, 255, 0.08), transparent 70%)',
                                pointerEvents: 'none',
                            }}
                        />
                    )}

                    <span className="gender-icon" style={{
                        transition: 'transform 0.4s ease',
                        transform: hovered === 'male' ? 'scale(1.15)' : 'scale(1)',
                    }}>👨</span>

                    <div className="gender-label" style={{ color: 'var(--neon-cyan)', marginBottom: '16px' }}>
                        Male
                    </div>

                    <div
                        style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '13px',
                            color: 'var(--text-muted)',
                            letterSpacing: '1px',
                            lineHeight: '1.8',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                            <span style={{ color: 'var(--neon-cyan)' }}>✋</span> Right hand → Destiny
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                            <span style={{ color: 'var(--neon-blue)' }}>🤚</span> Left hand → Achievements
                        </div>
                    </div>

                    {/* Next step instruction */}
                    <div style={{
                        marginTop: '16px',
                        padding: '10px 16px',
                        background: 'rgba(0, 240, 255, 0.06)',
                        border: '1px solid rgba(0, 240, 255, 0.15)',
                        borderRadius: '10px',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '12px',
                        color: 'var(--neon-cyan)',
                        fontWeight: '600',
                        letterSpacing: '1px',
                    }}>
                        📸 You will scan your <span style={{ color: '#fff', fontWeight: '700' }}>RIGHT</span> palm
                    </div>

                    {selected === 'male' && (
                        <div
                            style={{
                                position: 'absolute',
                                top: '14px',
                                right: '14px',
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.3), rgba(0, 240, 255, 0.1))',
                                border: '2px solid var(--neon-cyan)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '14px',
                                color: 'var(--neon-cyan)',
                                animation: 'fadeInScale 0.3s ease-out',
                            }}
                        >
                            ✓
                        </div>
                    )}
                </div>

                {/* Female Card */}
                <div
                    className={`glass-card gender-card gender-card-female ${selected === 'female' ? 'selected' : ''}`}
                    onClick={() => handleSelect('female')}
                    onMouseEnter={() => setHovered('female')}
                    onMouseLeave={() => setHovered(null)}
                    role="button"
                    tabIndex={0}
                    id="gender-female"
                    style={{
                        animation: 'slideInFromRight 0.6s ease-out 0.2s both',
                    }}
                >
                    {(hovered === 'female' || selected === 'female') && (
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: 'inherit',
                                background: 'radial-gradient(circle at center, rgba(255, 45, 149, 0.08), transparent 70%)',
                                pointerEvents: 'none',
                            }}
                        />
                    )}

                    <span className="gender-icon" style={{
                        transition: 'transform 0.4s ease',
                        transform: hovered === 'female' ? 'scale(1.15)' : 'scale(1)',
                    }}>👩</span>

                    <div className="gender-label" style={{ color: 'var(--neon-pink)', marginBottom: '16px' }}>
                        Female
                    </div>

                    <div
                        style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '13px',
                            color: 'var(--text-muted)',
                            letterSpacing: '1px',
                            lineHeight: '1.8',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                            <span style={{ color: 'var(--neon-pink)' }}>🤚</span> Left hand → Destiny
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                            <span style={{ color: 'var(--neon-purple)' }}>✋</span> Right hand → Achievements
                        </div>
                    </div>

                    {/* Next step instruction */}
                    <div style={{
                        marginTop: '16px',
                        padding: '10px 16px',
                        background: 'rgba(255, 45, 149, 0.06)',
                        border: '1px solid rgba(255, 45, 149, 0.15)',
                        borderRadius: '10px',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '12px',
                        color: 'var(--neon-pink)',
                        fontWeight: '600',
                        letterSpacing: '1px',
                    }}>
                        📸 You will scan your <span style={{ color: '#fff', fontWeight: '700' }}>LEFT</span> palm
                    </div>

                    {selected === 'female' && (
                        <div
                            style={{
                                position: 'absolute',
                                top: '14px',
                                right: '14px',
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, rgba(255, 45, 149, 0.3), rgba(255, 45, 149, 0.1))',
                                border: '2px solid var(--neon-pink)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '14px',
                                color: 'var(--neon-pink)',
                                animation: 'fadeInScale 0.3s ease-out',
                            }}
                        >
                            ✓
                        </div>
                    )}
                </div>
            </div>

            {/* Ancient Rule Card */}
            <div
                className="glass-card glass-card-glow"
                style={{
                    maxWidth: '520px',
                    margin: '44px auto 0',
                    padding: '24px 32px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    animation: 'fadeInUp 0.6s ease-out 0.5s both',
                }}
            >
                <span style={{
                    fontSize: '28px',
                    filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.4))',
                    flexShrink: 0,
                    marginTop: '2px',
                }}>📜</span>
                <div style={{ textAlign: 'left' }}>
                    <div
                        style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '11px',
                            letterSpacing: '3px',
                            marginBottom: '6px',
                        }}
                    >
                        <span className="gradient-text-gold">ANCIENT PALMISTRY RULE</span>
                    </div>
                    <div
                        style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.7',
                        }}
                    >
                        The dominant hand reveals what you've <strong style={{ color: 'var(--neon-cyan)' }}>made</strong> of
                        your life, while the non-dominant hand reveals your
                        natural <strong style={{ color: 'var(--neon-purple)' }}>potential</strong> and
                        <strong style={{ color: 'var(--neon-gold)' }}> destiny</strong>.
                    </div>
                </div>
            </div>
        </div>
    )
}
