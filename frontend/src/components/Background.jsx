import React, { useMemo } from 'react'

export default function Background() {
    // Stars with different sizes
    const stars = useMemo(() => {
        return Array.from({ length: 120 }, (_, i) => {
            const rand = Math.random()
            let sizeClass = 'small'
            if (rand > 0.9) sizeClass = 'large'
            else if (rand > 0.6) sizeClass = 'medium'

            return {
                id: i,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                sizeClass,
                delay: `${Math.random() * 6}s`,
                duration: `${Math.random() * 4 + 2}s`,
            }
        })
    }, [])

    // Floating particles
    const particles = useMemo(() => {
        const colors = [
            'rgba(0, 240, 255, 0.6)',
            'rgba(168, 85, 247, 0.5)',
            'rgba(255, 45, 149, 0.4)',
            'rgba(0, 255, 136, 0.4)',
            'rgba(255, 215, 0, 0.3)',
        ]
        return Array.from({ length: 25 }, (_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            size: Math.random() * 4 + 1,
            color: colors[Math.floor(Math.random() * colors.length)],
            delay: `${Math.random() * 15}s`,
            duration: `${Math.random() * 15 + 10}s`,
        }))
    }, [])

    // Mystical symbols floating
    const symbols = useMemo(() => {
        const syms = ['✦', '✧', '⟡', '◇', '⊹', '✵', '⊛', '☽', '✶']
        return Array.from({ length: 12 }, (_, i) => ({
            id: i,
            symbol: syms[i % syms.length],
            left: `${Math.random() * 90 + 5}%`,
            top: `${Math.random() * 90 + 5}%`,
            delay: `${Math.random() * 10}s`,
            duration: `${Math.random() * 20 + 15}s`,
            size: Math.random() * 14 + 14,
        }))
    }, [])

    return (
        <div className="app-background">
            {/* Nebula orbs */}
            <div className="bg-orb" />
            <div className="bg-orb" />
            <div className="bg-orb" />
            <div className="bg-orb" />

            {/* Grid */}
            <div className="bg-grid" />

            {/* Stars */}
            <div className="starfield">
                {stars.map(star => (
                    <div
                        key={star.id}
                        className={`star ${star.sizeClass}`}
                        style={{
                            left: star.left,
                            top: star.top,
                            animationDelay: star.delay,
                            animationDuration: star.duration,
                        }}
                    />
                ))}
            </div>

            {/* Floating particles */}
            {particles.map(p => (
                <div
                    key={`p-${p.id}`}
                    className="floating-particle"
                    style={{
                        left: p.left,
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        background: p.color,
                        boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
                        animationDelay: p.delay,
                        animationDuration: p.duration,
                    }}
                />
            ))}

            {/* Mystical symbols */}
            {symbols.map(s => (
                <div
                    key={`s-${s.id}`}
                    className="mystic-symbols"
                    style={{
                        left: s.left,
                        top: s.top,
                        fontSize: `${s.size}px`,
                        animationDelay: s.delay,
                        animationDuration: s.duration,
                    }}
                >
                    {s.symbol}
                </div>
            ))}
        </div>
    )
}
