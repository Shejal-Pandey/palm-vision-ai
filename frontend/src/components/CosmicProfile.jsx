import React, { useState, useEffect } from 'react'

function calcLifePath(dob) {
    if (!dob) return null
    let sum = dob.replace(/-/g, '').split('').map(Number).reduce((a, b) => a + b, 0)
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33)
        sum = sum.toString().split('').map(Number).reduce((a, b) => a + b, 0)
    return sum
}

function calcDestiny(name) {
    if (!name) return null
    const M = { a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9, j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9, s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8 }
    let sum = name.toLowerCase().split('').filter(c => M[c]).map(c => M[c]).reduce((a, b) => a + b, 0)
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33)
        sum = sum.toString().split('').map(Number).reduce((a, b) => a + b, 0)
    return sum
}

function calcSoulUrge(name) {
    if (!name) return null
    const V = { a: 1, e: 5, i: 9, o: 6, u: 3 }
    const d = name.toLowerCase().split('').filter(c => V[c]).map(c => V[c])
    if (!d.length) return 1
    let sum = d.reduce((a, b) => a + b, 0)
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33)
        sum = sum.toString().split('').map(Number).reduce((a, b) => a + b, 0)
    return sum
}

function getZodiac(dob) {
    if (!dob) return null
    const [, m, d] = dob.split('-').map(Number)
    const Z = [
        { s: 'Capricorn', sym: '♑', em: '🐐', el: 'Earth', r: [[1, 1, 1, 19], [12, 22, 12, 31]] },
        { s: 'Aquarius', sym: '♒', em: '🏺', el: 'Air', r: [[1, 20, 2, 18]] },
        { s: 'Pisces', sym: '♓', em: '🐟', el: 'Water', r: [[2, 19, 3, 20]] },
        { s: 'Aries', sym: '♈', em: '🐏', el: 'Fire', r: [[3, 21, 4, 19]] },
        { s: 'Taurus', sym: '♉', em: '🐂', el: 'Earth', r: [[4, 20, 5, 20]] },
        { s: 'Gemini', sym: '♊', em: '👯', el: 'Air', r: [[5, 21, 6, 20]] },
        { s: 'Cancer', sym: '♋', em: '🦀', el: 'Water', r: [[6, 21, 7, 22]] },
        { s: 'Leo', sym: '♌', em: '🦁', el: 'Fire', r: [[7, 23, 8, 22]] },
        { s: 'Virgo', sym: '♍', em: '👧', el: 'Earth', r: [[8, 23, 9, 22]] },
        { s: 'Libra', sym: '♎', em: '⚖️', el: 'Air', r: [[9, 23, 10, 22]] },
        { s: 'Scorpio', sym: '♏', em: '🦂', el: 'Water', r: [[10, 23, 11, 21]] },
        { s: 'Sagittarius', sym: '♐', em: '🏹', el: 'Fire', r: [[11, 22, 12, 21]] },
    ]
    for (const z of Z) {
        for (const [sm, sd, em2, ed] of z.r) {
            if ((m > sm || (m === sm && d >= sd)) && (m < em2 || (m === em2 && d <= ed))) return z
        }
    }
    return Z[0]
}

function getChineseZodiac(dob) {
    if (!dob) return null
    const y = parseInt(dob.split('-')[0])
    const A = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
    const E = ['🐀', '🐂', '🐅', '🐇', '🐉', '🐍', '🐎', '🐐', '🐒', '🐓', '🐕', '🐖']
    const i = (y - 4) % 12
    return { name: A[i], emoji: E[i] }
}

const LP = {
    1: { t: 'The Leader', tr: 'Independent, ambitious' }, 2: { t: 'The Peacemaker', tr: 'Diplomatic, sensitive' },
    3: { t: 'The Creator', tr: 'Expressive, creative' }, 4: { t: 'The Builder', tr: 'Stable, practical' },
    5: { t: 'The Explorer', tr: 'Adventurous, dynamic' }, 6: { t: 'The Nurturer', tr: 'Caring, harmonious' },
    7: { t: 'The Seeker', tr: 'Analytical, intuitive' }, 8: { t: 'The Achiever', tr: 'Powerful, authoritative' },
    9: { t: 'The Humanitarian', tr: 'Compassionate, wise' }, 11: { t: 'The Visionary', tr: 'Master intuition' },
    22: { t: 'The Master Builder', tr: 'Great potential' }, 33: { t: 'The Master Teacher', tr: 'Spiritual upliftment' },
}

const EC = {
    Fire: { c: '#ff6b35', bg: 'rgba(255,107,53,0.08)', bd: 'rgba(255,107,53,0.2)' },
    Earth: { c: '#00ff88', bg: 'rgba(0,255,136,0.08)', bd: 'rgba(0,255,136,0.2)' },
    Air: { c: '#00f0ff', bg: 'rgba(0,240,255,0.08)', bd: 'rgba(0,240,255,0.2)' },
    Water: { c: '#4d7cff', bg: 'rgba(77,124,255,0.08)', bd: 'rgba(77,124,255,0.2)' },
}

export default function CosmicProfile({ userData, isVisible }) {
    const [revealed, setRevealed] = useState(0)
    useEffect(() => {
        if (isVisible) {
            setRevealed(0)
            const t = setInterval(() => {
                setRevealed(p => { if (p >= 5) { clearInterval(t); return p } return p + 1 })
            }, 300)
            return () => clearInterval(t)
        }
    }, [isVisible])

    if (!userData?.dob || !userData?.name) return null

    const lp = calcLifePath(userData.dob)
    const dn = calcDestiny(userData.name)
    const su = calcSoulUrge(userData.name)
    const zod = getZodiac(userData.dob)
    const cz = getChineseZodiac(userData.dob)
    const lpInfo = LP[lp] || LP[1]
    const ec = EC[zod?.el] || EC.Fire

    const cards = [
        { label: 'ZODIAC SIGN', icon: zod?.em, title: zod?.s, sub: `${zod?.sym} • ${zod?.el} Element`, c: ec.c, bg: ec.bg, bd: ec.bd },
        { label: 'LIFE PATH', icon: '🔢', title: `${lp} — ${lpInfo.t}`, sub: lpInfo.tr, c: '#ffd700', bg: 'rgba(255,215,0,0.08)', bd: 'rgba(255,215,0,0.2)' },
        { label: 'DESTINY NUMBER', icon: '✨', title: `${dn}`, sub: LP[dn]?.t || 'Universal Energy', c: 'var(--neon-purple)', bg: 'rgba(168,85,247,0.08)', bd: 'rgba(168,85,247,0.2)' },
        { label: 'SOUL URGE', icon: '💎', title: `${su}`, sub: LP[su]?.t || 'Inner Light', c: 'var(--neon-pink)', bg: 'rgba(255,45,149,0.08)', bd: 'rgba(255,45,149,0.2)' },
        { label: 'CHINESE ZODIAC', icon: cz?.emoji, title: `Year of the ${cz?.name}`, sub: `Born ${userData.dob?.split('-')[0]}`, c: '#ffd700', bg: 'rgba(255,215,0,0.08)', bd: 'rgba(255,215,0,0.2)' },
    ]

    return (
        <div style={{ marginTop: '28px', animation: 'fadeInUp 0.6s ease-out' }}>
            <div className="glass-card" style={{
                padding: '24px 28px', marginBottom: '16px',
                background: 'linear-gradient(135deg, rgba(168,85,247,0.04), rgba(255,45,149,0.03))',
                border: '1px solid rgba(168,85,247,0.1)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '20px' }}>🌌</span>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', letterSpacing: '3px', color: 'var(--neon-purple)' }}>
                        COSMIC PROFILE
                    </div>
                </div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '1px' }}>
                    Numerology &amp; Astrology based on your name and birth date
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                {cards.map((card, i) => (
                    <div key={i} style={{
                        padding: '18px 20px', borderRadius: '16px', background: card.bg,
                        border: `1px solid ${card.bd}`,
                        opacity: revealed > i ? 1 : 0,
                        transform: revealed > i ? 'translateY(0)' : 'translateY(20px)',
                        transition: `all 0.4s ease-out ${i * 0.1}s`,
                    }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '9px', letterSpacing: '2px', color: card.c, opacity: 0.7, marginBottom: '10px' }}>
                            {card.label}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                            <span style={{ fontSize: '22px' }}>{card.icon}</span>
                            <div style={{ fontFamily: 'var(--font-display)', fontSize: '13px', letterSpacing: '1px', color: 'var(--text-primary)' }}>
                                {card.title}
                            </div>
                        </div>
                        <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                            {card.sub}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
