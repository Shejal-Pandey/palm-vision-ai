import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom'

const HISTORY_KEY = 'palmvision_reading_history'

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    } catch {
        return []
    }
}

export function saveReading(userData, reading, language) {
    const history = getHistory()
    const entry = {
        id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        timestamp: new Date().toISOString(),
        name: userData.name,
        age: userData.age,
        dob: userData.dob,
        gender: userData.gender,
        language,
        reading,
        palmImage: userData.capturedImage,
    }
    history.unshift(entry) // newest first
    // Keep max 20 readings
    if (history.length > 20) history.length = 20
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    return entry
}

export function downloadReadingPDF(entry) {
    // Use a printable HTML approach to generate PDF (no libraries needed)
    const cleanReading = entry.reading
        .replace(/#{1,6}\s*/g, '')
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')

    const sections = cleanReading.split('\n').filter(l => l.trim())

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Palm Reading - ${entry.name}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Playfair+Display:wght@400;700&display=swap');
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
            font-family: 'Inter', sans-serif;
            background: #0a0a19;
            color: #e0e0ea;
            padding: 0;
            min-height: 100vh;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 60px 50px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 30px;
            border-bottom: 1px solid rgba(168, 85, 247, 0.3);
        }
        
        .brand {
            font-family: 'Playfair Display', serif;
            font-size: 32px;
            font-weight: 700;
            background: linear-gradient(135deg, #00f0ff, #a855f7, #ff2d95);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: 4px;
            margin-bottom: 8px;
        }
        
        .subtitle {
            font-size: 12px;
            letter-spacing: 4px;
            color: #888;
            text-transform: uppercase;
        }
        
        .meta {
            display: flex;
            justify-content: center;
            gap: 24px;
            margin-top: 20px;
            flex-wrap: wrap;
        }
        
        .meta-item {
            padding: 8px 18px;
            background: rgba(168, 85, 247, 0.08);
            border: 1px solid rgba(168, 85, 247, 0.15);
            border-radius: 20px;
            font-size: 13px;
            color: #c0c0d0;
        }
        
        .palm-image {
            width: 200px;
            height: 150px;
            object-fit: cover;
            border-radius: 16px;
            border: 2px solid rgba(0, 240, 255, 0.2);
            margin: 20px auto;
            display: block;
            box-shadow: 0 0 30px rgba(0, 240, 255, 0.1);
        }
        
        .reading-content {
            margin-top: 30px;
        }
        
        .reading-content p {
            font-size: 15px;
            line-height: 1.8;
            margin-bottom: 12px;
            color: #d0d0e0;
        }
        
        .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            text-align: center;
            font-size: 11px;
            color: #666;
            letter-spacing: 1px;
        }
        
        @media print {
            body { background: white; color: #222; }
            .brand { -webkit-text-fill-color: #5b21b6; }
            .meta-item { border-color: #ddd; background: #f5f5ff; color: #444; }
            .palm-image { border-color: #ccc; }
            .reading-content p { color: #333; }
            .footer { color: #999; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="brand">PALMVISION AI</div>
            <div class="subtitle">AI-Powered Palm Reading Certificate</div>
            
            <div class="meta">
                <span class="meta-item">👤 ${entry.name}</span>
                <span class="meta-item">🎂 Age: ${entry.age}</span>
                <span class="meta-item">${entry.gender === 'male' ? '♂ Male' : '♀ Female'}</span>
                <span class="meta-item">📅 ${new Date(entry.dob).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            
            ${entry.palmImage ? `<img class="palm-image" src="${entry.palmImage}" alt="Palm scan" />` : ''}
        </div>
        
        <div class="reading-content">
            ${sections.map(line => `<p>${line}</p>`).join('\n            ')}
        </div>
        
        <div class="footer">
            <p>Generated by PalmVisionAI on ${new Date(entry.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
            <p style="margin-top: 4px;">⚡ This reading is generated by AI for entertainment and self-reflection.</p>
        </div>
    </div>
</body>
</html>`

    const blob = new Blob([htmlContent], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank')
    if (win) {
        win.addEventListener('load', () => {
            setTimeout(() => win.print(), 500)
        })
    }
    setTimeout(() => URL.revokeObjectURL(url), 10000)
}


export default function ReadingHistory({ onViewReading }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isVisible, setIsVisible] = useState(false)
    const [history, setHistory] = useState([])

    useEffect(() => {
        if (isOpen) {
            setHistory(getHistory())
            const t = setTimeout(() => setIsVisible(true), 50)
            return () => clearTimeout(t)
        } else {
            setIsVisible(false)
        }
    }, [isOpen])

    const clearHistory = () => {
        if (window.confirm('Are you sure you want to clear all reading history?')) {
            localStorage.removeItem(HISTORY_KEY)
            setHistory([])
        }
    }

    const deleteEntry = (id) => {
        const updated = history.filter(h => h.id !== id)
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
        setHistory(updated)
    }

    const historyCount = getHistory().length

    return (
        <>
            {/* Navbar button */}
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(168, 85, 247, 0.15)',
                    color: 'var(--text-dim)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontSize: '11px',
                    letterSpacing: '2px',
                    transition: 'all 0.3s',
                    position: 'relative',
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(168, 85, 247, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.3)'
                    e.currentTarget.style.color = 'var(--neon-purple)'
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.15)'
                    e.currentTarget.style.color = 'var(--text-dim)'
                }}
            >
                <span style={{ fontSize: '14px' }}>📜</span>
                HISTORY
                {historyCount > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--neon-purple), var(--neon-pink))',
                        color: 'white',
                        fontSize: '10px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid rgba(10, 10, 25, 0.8)',
                    }}>
                        {historyCount}
                    </span>
                )}
            </button>

            {/* History Modal */}
            {isOpen && ReactDOM.createPortal(
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 2000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(0, 0, 0, 0.7)',
                        backdropFilter: 'blur(10px)',
                        opacity: isVisible ? 1 : 0,
                        transition: 'opacity 0.3s',
                    }}
                    onClick={e => { if (e.target === e.currentTarget) setIsOpen(false) }}
                >
                    <div
                        style={{
                            width: '90%',
                            maxWidth: '600px',
                            maxHeight: '80vh',
                            borderRadius: '24px',
                            background: 'rgba(10, 10, 25, 0.97)',
                            border: '1px solid rgba(168, 85, 247, 0.2)',
                            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 100px rgba(168, 85, 247, 0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            transform: isVisible ? 'scale(1)' : 'scale(0.95)',
                            transition: 'transform 0.3s',
                        }}
                    >
                        {/* Header */}
                        <div style={{
                            padding: '24px 28px',
                            borderBottom: '1px solid rgba(168, 85, 247, 0.12)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexShrink: 0,
                        }}>
                            <div>
                                <div style={{
                                    fontFamily: 'var(--font-display)',
                                    fontSize: '18px',
                                    letterSpacing: '3px',
                                    color: 'var(--text-primary)',
                                }}>
                                    📜 READING HISTORY
                                </div>
                                <div style={{
                                    fontFamily: 'var(--font-ui)',
                                    fontSize: '12px',
                                    color: 'var(--text-dim)',
                                    marginTop: '4px',
                                }}>
                                    {history.length} saved reading{history.length !== 1 ? 's' : ''}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {history.length > 0 && (
                                    <button
                                        onClick={clearHistory}
                                        style={{
                                            padding: '8px 14px',
                                            borderRadius: '10px',
                                            background: 'rgba(255, 45, 149, 0.08)',
                                            border: '1px solid rgba(255, 45, 149, 0.15)',
                                            color: 'var(--neon-pink)',
                                            cursor: 'pointer',
                                            fontFamily: 'var(--font-ui)',
                                            fontSize: '11px',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        Clear All
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '10px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        color: 'var(--text-dim)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '16px',
                                    }}
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {/* List */}
                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '16px',
                        }}>
                            {history.length === 0 ? (
                                <div style={{
                                    textAlign: 'center',
                                    padding: '50px 20px',
                                    color: 'var(--text-dim)',
                                    fontFamily: 'var(--font-ui)',
                                }}>
                                    <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.5 }}>🔮</div>
                                    <div style={{ fontSize: '14px', marginBottom: '6px' }}>No readings yet</div>
                                    <div style={{ fontSize: '12px' }}>Your palm readings will appear here</div>
                                </div>
                            ) : (
                                history.map((entry, i) => (
                                    <div
                                        key={entry.id}
                                        style={{
                                            padding: '16px 20px',
                                            borderRadius: '16px',
                                            background: 'rgba(255, 255, 255, 0.02)',
                                            border: '1px solid rgba(168, 85, 247, 0.08)',
                                            marginBottom: '10px',
                                            transition: 'all 0.2s',
                                            cursor: 'default',
                                            animation: `fadeInUp 0.3s ease-out ${i * 0.05}s both`,
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.background = 'rgba(168, 85, 247, 0.05)'
                                            e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.15)'
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)'
                                            e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.08)'
                                        }}
                                    >
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            marginBottom: '10px',
                                        }}>
                                            <div>
                                                <div style={{
                                                    fontFamily: 'var(--font-display)',
                                                    fontSize: '15px',
                                                    color: 'var(--text-primary)',
                                                    letterSpacing: '1px',
                                                }}>
                                                    {entry.name}
                                                </div>
                                                <div style={{
                                                    fontFamily: 'var(--font-ui)',
                                                    fontSize: '11px',
                                                    color: 'var(--text-dim)',
                                                    marginTop: '4px',
                                                }}>
                                                    {new Date(entry.timestamp).toLocaleDateString(undefined, {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '8px',
                                                    fontSize: '10px',
                                                    fontFamily: 'var(--font-display)',
                                                    letterSpacing: '1px',
                                                    background: entry.gender === 'male'
                                                        ? 'rgba(0, 240, 255, 0.08)'
                                                        : 'rgba(255, 45, 149, 0.08)',
                                                    color: entry.gender === 'male'
                                                        ? 'var(--neon-cyan)'
                                                        : 'var(--neon-pink)',
                                                    border: `1px solid ${entry.gender === 'male'
                                                        ? 'rgba(0, 240, 255, 0.15)'
                                                        : 'rgba(255, 45, 149, 0.15)'}`,
                                                }}>
                                                    {entry.gender === 'male' ? '♂' : '♀'} Age {entry.age}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Preview */}
                                        <div style={{
                                            fontFamily: 'var(--font-ui)',
                                            fontSize: '13px',
                                            color: 'var(--text-secondary)',
                                            lineHeight: '1.5',
                                            maxHeight: '40px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            marginBottom: '12px',
                                        }}>
                                            {entry.reading?.substring(0, 150).replace(/[#*]/g, '')}...
                                        </div>

                                        {/* Actions */}
                                        <div style={{
                                            display: 'flex',
                                            gap: '8px',
                                        }}>
                                            <button
                                                onClick={() => downloadReadingPDF(entry)}
                                                style={{
                                                    padding: '7px 14px',
                                                    borderRadius: '10px',
                                                    background: 'rgba(0, 240, 255, 0.06)',
                                                    border: '1px solid rgba(0, 240, 255, 0.12)',
                                                    color: 'var(--neon-cyan)',
                                                    cursor: 'pointer',
                                                    fontFamily: 'var(--font-ui)',
                                                    fontSize: '11px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    transition: 'all 0.2s',
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.background = 'rgba(0, 240, 255, 0.12)'
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.background = 'rgba(0, 240, 255, 0.06)'
                                                }}
                                            >
                                                📄 Download PDF
                                            </button>
                                            <button
                                                onClick={() => deleteEntry(entry.id)}
                                                style={{
                                                    padding: '7px 14px',
                                                    borderRadius: '10px',
                                                    background: 'rgba(255, 45, 149, 0.04)',
                                                    border: '1px solid rgba(255, 45, 149, 0.1)',
                                                    color: 'var(--text-dim)',
                                                    cursor: 'pointer',
                                                    fontFamily: 'var(--font-ui)',
                                                    fontSize: '11px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    transition: 'all 0.2s',
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.color = 'var(--neon-pink)'
                                                    e.currentTarget.style.background = 'rgba(255, 45, 149, 0.08)'
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.color = 'var(--text-dim)'
                                                    e.currentTarget.style.background = 'rgba(255, 45, 149, 0.04)'
                                                }}
                                            >
                                                🗑️ Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
                , document.body)}
        </>
    )
}
