import React from 'react'
import ReadingHistory from './ReadingHistory'
import ThemeSwitcher from './ThemeSwitcher'

export default function Navbar({ appMode, onGoHome }) {
    return (
        <nav className="navbar">
            <div className="navbar-logo">
                <img
                    src="/logo.png"
                    alt="PalmVisionAI"
                    style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        objectFit: 'cover',
                        filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.4))',
                        cursor: appMode !== 'select' ? 'pointer' : 'default',
                    }}
                    onClick={appMode !== 'select' ? onGoHome : undefined}
                />
                <div
                    style={{ cursor: appMode !== 'select' ? 'pointer' : 'default' }}
                    onClick={appMode !== 'select' ? onGoHome : undefined}
                >
                    <div className="navbar-title">
                        PALMVISION<span style={{
                            background: 'linear-gradient(90deg, var(--neon-purple), var(--neon-pink))',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>AI</span>
                    </div>
                    <div className="navbar-subtitle">AI-Powered Palmistry</div>
                </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Back to Home button — visible when inside a reading flow */}
                {appMode && appMode !== 'select' && (
                    <button
                        className="navbar-back-btn"
                        onClick={onGoHome}
                    >
                        <span style={{ fontSize: '14px' }}>⟵</span>
                        HOME
                    </button>
                )}
                <ReadingHistory />
                <ThemeSwitcher />
                <div
                    style={{
                        fontFamily: 'var(--font-ui)',
                        fontSize: '11px',
                        color: 'var(--text-dim)',
                        letterSpacing: '2px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                    }}
                >
                    <span style={{ fontSize: '13px' }}>🔮</span>
                    v3.0
                </div>
                <div className="navbar-status">
                    <div className="status-dot" />
                    AI ONLINE
                </div>
            </div>
        </nav>
    )
}
