import React, { useState, useRef, useEffect, useCallback } from 'react'

const SUGGESTED_QUESTIONS = [
    { emoji: '💕', text: 'When will I find true love?' },
    { emoji: '💼', text: 'What career suits me best?' },
    { emoji: '🔮', text: 'What does my future hold?' },
    { emoji: '💰', text: 'Will I be wealthy?' },
    { emoji: '✈️', text: 'Will I travel abroad?' },
    { emoji: '🧠', text: 'What are my hidden talents?' },
]

export default function OracleChat({ reading, userData, currentLanguage = 'english' }) {
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [isVisible, setIsVisible] = useState(false)
    const messagesEndRef = useRef(null)
    const inputRef = useRef(null)

    useEffect(() => {
        if (isOpen) {
            const t = setTimeout(() => setIsVisible(true), 50)
            return () => clearTimeout(t)
        } else {
            setIsVisible(false)
        }
    }, [isOpen])

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages, isTyping])

    useEffect(() => {
        if (isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 300)
        }
    }, [isOpen])

    const sendMessage = useCallback(async (text) => {
        if (!text.trim() || isTyping) return

        const userMsg = { role: 'user', content: text.trim() }
        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsTyping(true)

        try {
            const response = await fetch('/api/oracle-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question: text.trim(),
                    reading: reading,
                    name: userData.name,
                    age: userData.age,
                    dob: userData.dob,
                    gender: userData.gender,
                    language: currentLanguage,
                    chatHistory: messages.slice(-10), // last 10 messages for context
                }),
            })

            if (!response.ok) {
                throw new Error('Failed to get response')
            }

            const data = await response.json()
            setMessages(prev => [...prev, { role: 'oracle', content: data.answer }])
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'oracle',
                content: currentLanguage === 'hindi'
                    ? '🔮 क्षमा करें, कृपया पुनः प्रयास करें।'
                    : '🔮 The cosmic connection was interrupted. Please try again.',
            }])
        } finally {
            setIsTyping(false)
        }
    }, [isTyping, reading, userData, currentLanguage, messages])

    const handleSubmit = (e) => {
        e.preventDefault()
        sendMessage(input)
    }

    // Floating chat button
    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    position: 'fixed',
                    bottom: '28px',
                    right: '28px',
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.9), rgba(0, 240, 255, 0.8))',
                    border: '2px solid rgba(255, 255, 255, 0.15)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px',
                    boxShadow: '0 8px 32px rgba(168, 85, 247, 0.4), 0 0 60px rgba(168, 85, 247, 0.15)',
                    zIndex: 1000,
                    transition: 'all 0.3s ease',
                    animation: 'breathe 3s ease-in-out infinite',
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.1)'
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(168, 85, 247, 0.5), 0 0 80px rgba(168, 85, 247, 0.2)'
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)'
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(168, 85, 247, 0.4), 0 0 60px rgba(168, 85, 247, 0.15)'
                }}
                title="Chat with the Oracle"
            >
                🔮
            </button>
        )
    }

    return (
        <div
            style={{
                position: 'fixed',
                bottom: '28px',
                right: '28px',
                width: '400px',
                maxWidth: 'calc(100vw - 40px)',
                height: '560px',
                maxHeight: 'calc(100vh - 120px)',
                borderRadius: '24px',
                background: 'rgba(10, 10, 25, 0.95)',
                border: '1px solid rgba(168, 85, 247, 0.2)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 100px rgba(168, 85, 247, 0.1)',
                backdropFilter: 'blur(40px)',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)',
                transition: 'all 0.3s ease-out',
            }}
        >
            {/* Header */}
            <div
                style={{
                    padding: '18px 20px',
                    background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(0, 240, 255, 0.08))',
                    borderBottom: '1px solid rgba(168, 85, 247, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(0, 240, 255, 0.2))',
                        border: '1px solid rgba(168, 85, 247, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                    }}>
                        🔮
                    </div>
                    <div>
                        <div style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '14px',
                            letterSpacing: '2px',
                            color: 'var(--text-primary)',
                        }}>
                            {currentLanguage === 'hindi' ? 'AI ज्योतिषी' : 'AI ORACLE'}
                        </div>
                        <div style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '11px',
                            color: 'var(--neon-green)',
                            letterSpacing: '1px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                        }}>
                            <div style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: 'var(--neon-green)',
                                boxShadow: '0 0 8px var(--neon-green)',
                            }} />
                            {currentLanguage === 'hindi' ? 'ऑनलाइन' : 'Online'}
                        </div>
                    </div>
                </div>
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
                        transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => {
                        e.currentTarget.style.background = 'rgba(255, 45, 149, 0.15)'
                        e.currentTarget.style.borderColor = 'rgba(255, 45, 149, 0.3)'
                        e.currentTarget.style.color = '#ff2d95'
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        e.currentTarget.style.color = 'var(--text-dim)'
                    }}
                >
                    ✕
                </button>
            </div>

            {/* Messages */}
            <div
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                }}
            >
                {/* Welcome message */}
                {messages.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px', filter: 'drop-shadow(0 0 20px rgba(168, 85, 247, 0.4))' }}>
                            🔮
                        </div>
                        <div style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '16px',
                            letterSpacing: '3px',
                            color: 'var(--neon-purple)',
                            marginBottom: '8px',
                        }}>
                            {currentLanguage === 'hindi' ? 'AI ज्योतिषी से पूछें' : 'ASK THE ORACLE'}
                        </div>
                        <div style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.6',
                            marginBottom: '24px',
                        }}>
                            {currentLanguage === 'hindi'
                                ? `${userData.name}, अपने हस्तरेखा पठन के बारे में कुछ भी पूछें!`
                                : `${userData.name}, ask anything about your palm reading!`
                            }
                        </div>

                        {/* Suggested questions */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                        }}>
                            {SUGGESTED_QUESTIONS.map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => sendMessage(q.text)}
                                    style={{
                                        padding: '10px 16px',
                                        borderRadius: '12px',
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid rgba(168, 85, 247, 0.12)',
                                        color: 'var(--text-secondary)',
                                        cursor: 'pointer',
                                        fontFamily: 'var(--font-ui)',
                                        fontSize: '13px',
                                        textAlign: 'left',
                                        transition: 'all 0.2s',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.background = 'rgba(168, 85, 247, 0.08)'
                                        e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.25)'
                                        e.currentTarget.style.color = 'var(--text-primary)'
                                        e.currentTarget.style.transform = 'translateX(4px)'
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'
                                        e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.12)'
                                        e.currentTarget.style.color = 'var(--text-secondary)'
                                        e.currentTarget.style.transform = 'translateX(0)'
                                    }}
                                >
                                    <span style={{ fontSize: '16px' }}>{q.emoji}</span>
                                    {q.text}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Chat messages */}
                {messages.map((msg, i) => (
                    <div
                        key={i}
                        style={{
                            display: 'flex',
                            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                            animation: 'fadeInUp 0.3s ease-out both',
                        }}
                    >
                        <div style={{
                            maxWidth: '85%',
                            padding: '12px 16px',
                            borderRadius: msg.role === 'user'
                                ? '16px 16px 4px 16px'
                                : '16px 16px 16px 4px',
                            background: msg.role === 'user'
                                ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(77, 124, 255, 0.12))'
                                : 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(255, 45, 149, 0.06))',
                            border: `1px solid ${msg.role === 'user'
                                ? 'rgba(0, 240, 255, 0.15)'
                                : 'rgba(168, 85, 247, 0.12)'}`,
                            fontFamily: 'var(--font-ui)',
                            fontSize: '14px',
                            lineHeight: '1.6',
                            color: 'var(--text-primary)',
                            whiteSpace: 'pre-wrap',
                        }}>
                            {msg.role === 'oracle' && (
                                <span style={{
                                    fontSize: '12px',
                                    color: 'var(--neon-purple)',
                                    fontFamily: 'var(--font-display)',
                                    letterSpacing: '2px',
                                    display: 'block',
                                    marginBottom: '6px',
                                }}>
                                    🔮 ORACLE
                                </span>
                            )}
                            {msg.content}
                        </div>
                    </div>
                ))}

                {/* Typing indicator */}
                {isTyping && (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-start',
                        animation: 'fadeInUp 0.3s ease-out both',
                    }}>
                        <div style={{
                            padding: '14px 20px',
                            borderRadius: '16px 16px 16px 4px',
                            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(255, 45, 149, 0.06))',
                            border: '1px solid rgba(168, 85, 247, 0.12)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                        }}>
                            {[0, 1, 2].map(i => (
                                <div
                                    key={i}
                                    style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        background: 'var(--neon-purple)',
                                        animation: `breathe 1.2s ease-in-out ${i * 0.2}s infinite`,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
                onSubmit={handleSubmit}
                style={{
                    padding: '14px 16px',
                    borderTop: '1px solid rgba(168, 85, 247, 0.1)',
                    background: 'rgba(5, 5, 16, 0.5)',
                    display: 'flex',
                    gap: '10px',
                    flexShrink: 0,
                }}
            >
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder={currentLanguage === 'hindi' ? 'अपना प्रश्न पूछें...' : 'Ask the Oracle...'}
                    disabled={isTyping}
                    style={{
                        flex: 1,
                        padding: '12px 16px',
                        borderRadius: '14px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(168, 85, 247, 0.15)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '14px',
                        outline: 'none',
                        transition: 'all 0.2s',
                    }}
                    onFocus={e => {
                        e.target.style.borderColor = 'rgba(168, 85, 247, 0.4)'
                        e.target.style.boxShadow = '0 0 15px rgba(168, 85, 247, 0.1)'
                    }}
                    onBlur={e => {
                        e.target.style.borderColor = 'rgba(168, 85, 247, 0.15)'
                        e.target.style.boxShadow = 'none'
                    }}
                />
                <button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '14px',
                        background: input.trim()
                            ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.8), rgba(0, 240, 255, 0.6))'
                            : 'rgba(255, 255, 255, 0.05)',
                        border: 'none',
                        cursor: input.trim() ? 'pointer' : 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        transition: 'all 0.2s',
                        flexShrink: 0,
                        opacity: input.trim() ? 1 : 0.4,
                    }}
                >
                    ✦
                </button>
            </form>
        </div>
    )
}
