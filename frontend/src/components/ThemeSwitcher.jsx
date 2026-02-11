import React, { useState, useEffect, useRef, createContext, useContext } from 'react'
import ReactDOM from 'react-dom'

const THEMES = {
    cosmic: {
        name: 'Cosmic Dark',
        emoji: '🌌',
        vars: {} // default, no overrides needed
    },
    golden: {
        name: 'Golden Oracle',
        emoji: '✨',
        vars: {
            '--neon-cyan': '#ffd700',
            '--neon-purple': '#ff8c00',
            '--neon-pink': '#ff6b35',
            '--neon-green': '#ffd700',
            '--neon-gold': '#ffaa00',
            '--neon-blue': '#ff8c00',
            '--glow-cyan': '0 0 20px rgba(255,215,0,0.25), 0 0 40px rgba(255,215,0,0.08)',
            '--glow-purple': '0 0 20px rgba(255,140,0,0.25), 0 0 40px rgba(255,140,0,0.08)',
        }
    },
    mystic: {
        name: 'Mystic Purple',
        emoji: '🔮',
        vars: {
            '--neon-cyan': '#c084fc',
            '--neon-purple': '#e879f9',
            '--neon-pink': '#f472b6',
            '--neon-green': '#a78bfa',
            '--neon-gold': '#e879f9',
            '--neon-blue': '#818cf8',
            '--glow-cyan': '0 0 20px rgba(192,132,252,0.25), 0 0 40px rgba(192,132,252,0.08)',
            '--glow-purple': '0 0 20px rgba(232,121,249,0.25), 0 0 40px rgba(232,121,249,0.08)',
        }
    },
    ocean: {
        name: 'Deep Ocean',
        emoji: '🌊',
        vars: {
            '--neon-cyan': '#22d3ee',
            '--neon-purple': '#06b6d4',
            '--neon-pink': '#0ea5e9',
            '--neon-green': '#34d399',
            '--neon-gold': '#22d3ee',
            '--neon-blue': '#38bdf8',
            '--bg-primary': '#020617',
            '--bg-secondary': '#0f172a',
            '--glow-cyan': '0 0 20px rgba(34,211,238,0.25), 0 0 40px rgba(34,211,238,0.08)',
            '--glow-purple': '0 0 20px rgba(6,182,212,0.25), 0 0 40px rgba(6,182,212,0.08)',
        }
    },
    blood: {
        name: 'Blood Moon',
        emoji: '🌑',
        vars: {
            '--neon-cyan': '#ef4444',
            '--neon-purple': '#dc2626',
            '--neon-pink': '#f87171',
            '--neon-green': '#fb923c',
            '--neon-gold': '#ef4444',
            '--neon-blue': '#b91c1c',
            '--bg-primary': '#0a0000',
            '--bg-secondary': '#1a0505',
            '--glow-cyan': '0 0 20px rgba(239,68,68,0.25), 0 0 40px rgba(239,68,68,0.08)',
            '--glow-purple': '0 0 20px rgba(220,38,38,0.25), 0 0 40px rgba(220,38,38,0.08)',
        }
    },
}

// Store default CSS vars on first load
let defaultVars = null
function captureDefaults() {
    if (defaultVars) return defaultVars
    const root = document.documentElement
    const style = getComputedStyle(root)
    defaultVars = {}
    const keys = [
        '--neon-cyan', '--neon-purple', '--neon-pink', '--neon-green', '--neon-gold', '--neon-blue',
        '--bg-primary', '--bg-secondary',
        '--glow-cyan', '--glow-purple',
    ]
    keys.forEach(k => { defaultVars[k] = style.getPropertyValue(k).trim() })
    return defaultVars
}

export const ThemeContext = createContext({ theme: 'cosmic', setTheme: () => { } })
export const useTheme = () => useContext(ThemeContext)

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => localStorage.getItem('pv_theme') || 'cosmic')

    useEffect(() => {
        const defaults = captureDefaults()
        const root = document.documentElement
        const themeObj = THEMES[theme]

        // Reset to defaults first
        Object.entries(defaults).forEach(([k, v]) => root.style.setProperty(k, v))
        // Apply theme overrides
        if (themeObj?.vars) {
            Object.entries(themeObj.vars).forEach(([k, v]) => root.style.setProperty(k, v))
        }
        localStorage.setItem('pv_theme', theme)
    }, [theme])

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export default function ThemeSwitcher() {
    const { theme, setTheme } = useTheme()
    const [isOpen, setIsOpen] = useState(false)
    const buttonRef = useRef(null)
    const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 })

    useEffect(() => {
        if (isOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect()
            setDropdownPos({
                top: rect.bottom + 8,
                right: window.innerWidth - rect.right,
            })
        }
    }, [isOpen])

    return (
        <div style={{ position: 'relative' }}>
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 16px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(168,85,247,0.15)',
                    color: 'var(--text-dim)', cursor: 'pointer',
                    fontFamily: 'var(--font-display)', fontSize: '11px',
                    letterSpacing: '2px', transition: 'all 0.3s',
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(168,85,247,0.1)'
                    e.currentTarget.style.borderColor = 'rgba(168,85,247,0.3)'
                    e.currentTarget.style.color = 'var(--neon-purple)'
                }}
                onMouseLeave={e => {
                    if (!isOpen) {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
                        e.currentTarget.style.borderColor = 'rgba(168,85,247,0.15)'
                        e.currentTarget.style.color = 'var(--text-dim)'
                    }
                }}
            >
                <span style={{ fontSize: '14px' }}>{THEMES[theme]?.emoji || '🌌'}</span>
                THEME
            </button>

            {isOpen && ReactDOM.createPortal(
                <>
                    {/* Backdrop */}
                    <div
                        style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
                        onClick={() => setIsOpen(false)}
                    />
                    {/* Dropdown */}
                    <div style={{
                        position: 'fixed',
                        top: `${dropdownPos.top}px`,
                        right: `${dropdownPos.right}px`,
                        width: '220px', borderRadius: '16px',
                        background: 'rgba(10,10,25,0.97)',
                        border: '1px solid rgba(168,85,247,0.15)',
                        boxShadow: '0 15px 40px rgba(0,0,0,0.5)',
                        zIndex: 9999, padding: '8px',
                        animation: 'fadeInUp 0.2s ease-out',
                    }}>
                        <div style={{
                            fontFamily: 'var(--font-display)', fontSize: '9px',
                            letterSpacing: '3px', color: 'var(--text-dim)',
                            padding: '8px 12px 6px', marginBottom: '4px',
                        }}>
                            SELECT THEME
                        </div>
                        {Object.entries(THEMES).map(([key, t]) => (
                            <button
                                key={key}
                                onClick={() => { setTheme(key); setIsOpen(false) }}
                                style={{
                                    width: '100%', padding: '10px 14px',
                                    borderRadius: '10px', border: 'none',
                                    background: theme === key ? 'rgba(168,85,247,0.1)' : 'transparent',
                                    color: theme === key ? 'var(--text-primary)' : 'var(--text-secondary)',
                                    cursor: 'pointer', display: 'flex',
                                    alignItems: 'center', gap: '10px',
                                    fontFamily: 'var(--font-ui)', fontSize: '13px',
                                    letterSpacing: '1px', transition: 'all 0.2s',
                                    textAlign: 'left',
                                }}
                                onMouseEnter={e => {
                                    if (theme !== key) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                                }}
                                onMouseLeave={e => {
                                    if (theme !== key) e.currentTarget.style.background = 'transparent'
                                }}
                            >
                                <span style={{ fontSize: '16px' }}>{t.emoji}</span>
                                {t.name}
                                {theme === key && (
                                    <span style={{
                                        marginLeft: 'auto', fontSize: '10px',
                                        color: 'var(--neon-green)',
                                    }}>✓</span>
                                )}
                            </button>
                        ))}
                    </div>
                </>,
                document.body
            )}
        </div>
    )
}
