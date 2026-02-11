import React, { useRef, useState, useEffect, useCallback } from 'react'

export default function CameraStep({ gender, onCapture, onRetake, isValidating, validationError }) {
    const videoRef = useRef(null)
    const canvasRef = useRef(null)
    const detectionCanvasRef = useRef(null)
    const streamRef = useRef(null)
    const animFrameRef = useRef(null)
    const [cameraReady, setCameraReady] = useState(false)
    const [countdown, setCountdown] = useState(null)
    const [flash, setFlash] = useState(false)
    const [isVisible, setIsVisible] = useState(false)
    const [detectionState, setDetectionState] = useState('waiting') // waiting | wrong_hand | wrong_object | detected
    const [detectionConfidence, setDetectionConfidence] = useState(0)
    const [scanAngle, setScanAngle] = useState(0)

    const isFemale = gender === 'female'
    const destinyHand = isFemale ? 'LEFT' : 'RIGHT'
    const handEmoji = isFemale ? '🤚' : '✋'

    // Guide dimensions — big enough for full palm + fingers
    const GUIDE_WIDTH_RATIO = 0.52
    const GUIDE_HEIGHT_RATIO = 0.82

    useEffect(() => {
        const t = setTimeout(() => setIsVisible(true), 100)
        return () => clearTimeout(t)
    }, [])

    // Rotating scan effect
    useEffect(() => {
        let frame
        let angle = 0
        const animate = () => {
            angle = (angle + 0.5) % 360
            setScanAngle(angle)
            frame = requestAnimationFrame(animate)
        }
        frame = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(frame)
    }, [])

    // Start camera
    useEffect(() => {
        let mounted = true
        async function startCamera() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'user',
                        width: { ideal: 1920 },
                        height: { ideal: 1080 },
                    },
                })
                if (mounted && videoRef.current) {
                    videoRef.current.srcObject = stream
                    streamRef.current = stream
                    videoRef.current.onloadedmetadata = () => {
                        videoRef.current.play()
                        setCameraReady(true)
                    }
                }
            } catch (err) {
                console.error('Camera error:', err)
            }
        }
        startCamera()
        return () => {
            mounted = false
            if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
        }
    }, [])

    // ==========================================
    // SMART HAND DETECTION LOOP
    // ==========================================
    useEffect(() => {
        if (!cameraReady || !videoRef.current) return

        const video = videoRef.current
        const canvas = detectionCanvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d', { willReadFrequently: true })

        let lastCheck = 0
        const CHECK_INTERVAL = 200
        let consecutiveDetections = 0

        function detectHand(timestamp) {
            animFrameRef.current = requestAnimationFrame(detectHand)
            if (timestamp - lastCheck < CHECK_INTERVAL) return
            lastCheck = timestamp
            if (video.readyState < 2) return

            const vw = video.videoWidth
            const vh = video.videoHeight
            if (!vw || !vh) return

            // Guide area in actual video coordinates
            const guideW = Math.floor(vw * GUIDE_WIDTH_RATIO)
            const guideH = Math.floor(vh * GUIDE_HEIGHT_RATIO)
            const guideX = Math.floor((vw - guideW) / 2)
            const guideY = Math.floor((vh - guideH) / 2)

            canvas.width = guideW
            canvas.height = guideH

            // Draw mirrored (to match what user sees)
            ctx.save()
            ctx.translate(guideW, 0)
            ctx.scale(-1, 1)
            ctx.drawImage(video, guideX, guideY, guideW, guideH, 0, 0, guideW, guideH)
            ctx.restore()

            const imageData = ctx.getImageData(0, 0, guideW, guideH)
            const data = imageData.data

            // ---- Count skin pixels ----
            let totalSkin = 0
            const sampleStep = 5 // sample every 5th pixel for performance

            for (let y = 0; y < guideH; y += sampleStep) {
                for (let x = 0; x < guideW; x += sampleStep) {
                    const idx = (y * guideW + x) * 4
                    const r = data[idx], g = data[idx + 1], b = data[idx + 2]

                    if (isSkinColor(r, g, b)) {
                        totalSkin++
                    }
                }
            }

            const totalSampled = Math.floor((guideW / sampleStep) * (guideH / sampleStep))
            const skinRatio = totalSkin / totalSampled

            // ---- Detection logic ----
            if (skinRatio < 0.08) {
                // Very little skin — nothing in frame
                consecutiveDetections = 0
                setDetectionState('waiting')
                setDetectionConfidence(Math.round(skinRatio / 0.08 * 25))
                return
            }

            if (skinRatio < 0.15) {
                // Some skin but not enough to be a full palm
                consecutiveDetections = 0
                setDetectionState('wrong_object')
                setDetectionConfidence(Math.round(skinRatio * 100 * 2))
                return
            }

            // Enough skin detected — likely a palm
            consecutiveDetections++

            // Require 3 consecutive detections to lock (avoids flickering)
            if (consecutiveDetections >= 3) {
                const confidence = Math.min(skinRatio / 0.30, 1)
                setDetectionState('detected')
                setDetectionConfidence(Math.round(confidence * 100))
            } else {
                setDetectionState('wrong_object')
                setDetectionConfidence(Math.round(skinRatio * 100 * 2))
            }
        }

        animFrameRef.current = requestAnimationFrame(detectHand)
        return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current) }
    }, [cameraReady, isFemale])

    // Skin color detection — works for wide range of skin tones
    function isSkinColor(r, g, b) {
        // Rule 1: Classic RGB skin detection (lighter skin)
        const rule1 = r > 70 && g > 35 && b > 15 &&
            r > g && r > b && (r - g) > 8 && (r - b) > 10 &&
            r < 255 && g < 240

        // Rule 2: Broader range for medium/dark skin tones
        const rule2 = r > 45 && g > 25 && b > 10 &&
            r > b && (r + g + b) > 100 && (r + g + b) < 750 &&
            Math.max(r, g, b) - Math.min(r, g, b) > 5 &&
            (r - b) > 3

        // Rule 3: HSV-based for robustness across lighting
        const max = Math.max(r, g, b), min = Math.min(r, g, b), diff = max - min
        let h = 0
        if (diff > 0) {
            if (max === r) h = 60 * (((g - b) / diff) % 6)
            else if (max === g) h = 60 * ((b - r) / diff + 2)
            else h = 60 * ((r - g) / diff + 4)
        }
        if (h < 0) h += 360
        const s = max > 0 ? diff / max : 0
        const v = max / 255
        const rule3 = h >= 0 && h <= 55 && s >= 0.05 && s <= 0.80 && v >= 0.15

        return (rule1) || (rule2 && rule3)
    }

    // ==========================================
    // CAPTURE — Only the guide area, high quality
    // ==========================================
    const captureImage = useCallback(() => {
        if (detectionState !== 'detected') return
        setCountdown(3)
        let count = 3
        const interval = setInterval(() => {
            count--
            if (count > 0) {
                setCountdown(count)
            } else {
                clearInterval(interval)
                setCountdown(null)
                setFlash(true)
                setTimeout(() => setFlash(false), 400)

                const video = videoRef.current
                const canvas = canvasRef.current
                if (video && canvas) {
                    const vw = video.videoWidth
                    const vh = video.videoHeight

                    // Crop to guide area only for clear palm image
                    const guideW = Math.floor(vw * GUIDE_WIDTH_RATIO)
                    const guideH = Math.floor(vh * GUIDE_HEIGHT_RATIO)
                    const guideX = Math.floor((vw - guideW) / 2)
                    const guideY = Math.floor((vh - guideH) / 2)

                    // Use higher resolution for clarity
                    canvas.width = guideW
                    canvas.height = guideH
                    const ctx = canvas.getContext('2d')

                    // Mirror and crop to guide area
                    ctx.save()
                    ctx.translate(guideW, 0)
                    ctx.scale(-1, 1)
                    ctx.drawImage(video, guideX, guideY, guideW, guideH, 0, 0, guideW, guideH)
                    ctx.restore()

                    // High quality JPEG
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.95)

                    // Don't stop camera — keep it running in case validation rejects
                    // Camera will be cleaned up on unmount when moving to next step
                    onCapture(dataUrl)
                }
            }
        }, 1000)
    }, [onCapture, detectionState])

    // ==========================================
    // UI STATES
    // ==========================================
    const isDetected = detectionState === 'detected'

    const isWrongObject = detectionState === 'wrong_object'

    const guideColor = isDetected ? '#00ff88' :
        isWrongObject ? '#ff9500' :
            '#00f0ff'

    const guideGlow = isDetected
        ? '0 0 40px rgba(0,255,136,0.35), 0 0 80px rgba(0,255,136,0.1)'
        : isWrongObject
            ? '0 0 30px rgba(255,149,0,0.3)'
            : '0 0 25px rgba(0,240,255,0.15)'

    const statusText = isDetected ? `✅ ${destinyHand} HAND LOCKED — Ready to Scan!`
        : isWrongObject ? `🖐️ Move your ${destinyHand} palm closer — fill the scan area`
            : `Waiting for ${destinyHand} palm...`

    const statusColor = isDetected ? '#00ff88' :
        isWrongObject ? '#ff9500' :
            '#00f0ff'

    return (
        <div
            className="step-container"
            style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
                transition: 'all 0.8s ease-out',
                width: '100%',
                maxWidth: '760px',
                textAlign: 'center',
            }}
        >
            {/* ===== Sci-Fi Header ===== */}
            <div style={{ marginBottom: '24px' }}>
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '14px', marginBottom: '12px',
                }}>
                    <div style={{
                        width: '50px', height: '1px',
                        background: `linear-gradient(90deg, transparent, ${guideColor})`,
                        transition: 'background 0.5s',
                    }} />
                    <h2 className="heading-display" style={{ fontSize: '22px', letterSpacing: '6px' }}>
                        <span style={{ color: guideColor, transition: 'color 0.5s' }}>◈</span>
                        {' '}BIOMETRIC PALM SCANNER{' '}
                        <span style={{ color: guideColor, transition: 'color 0.5s' }}>◈</span>
                    </h2>
                    <div style={{
                        width: '50px', height: '1px',
                        background: `linear-gradient(90deg, ${guideColor}, transparent)`,
                        transition: 'background 0.5s',
                    }} />
                </div>

                {/* Gender-specific hand instruction card */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '16px',
                    margin: '16px auto',
                    padding: '14px 28px',
                    maxWidth: '480px',
                    background: isFemale
                        ? 'linear-gradient(135deg, rgba(255,45,149,0.06), rgba(168,85,247,0.04))'
                        : 'linear-gradient(135deg, rgba(0,240,255,0.06), rgba(77,124,255,0.04))',
                    border: `1px solid ${isFemale ? 'rgba(255,45,149,0.2)' : 'rgba(0,240,255,0.2)'}`,
                    borderRadius: '16px',
                    backdropFilter: 'blur(10px)',
                }}>
                    <div style={{
                        fontSize: '38px',
                        filter: `drop-shadow(0 0 12px ${isFemale ? '#ff2d95' : '#00f0ff'})`,
                        animation: 'floatSlow 4s ease-in-out infinite',
                    }}>
                        {isFemale ? '🤚' : '✋'}
                    </div>
                    <div style={{ textAlign: 'left' }}>
                        <div style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '14px',
                            letterSpacing: '3px',
                            color: isFemale ? '#ff2d95' : '#00f0ff',
                            fontWeight: '700',
                            marginBottom: '4px',
                        }}>
                            SHOW YOUR {destinyHand} PALM
                        </div>
                        <div style={{
                            fontFamily: 'var(--font-ui)',
                            fontSize: '13px',
                            color: 'var(--text-secondary)',
                            lineHeight: '1.4',
                        }}>
                            {isFemale
                                ? 'As a female, your LEFT hand reveals your destiny. Place your left palm facing the camera with fingers spread.'
                                : 'As a male, your RIGHT hand reveals your destiny. Place your right palm facing the camera with fingers spread.'
                            }
                        </div>
                    </div>
                </div>

                {/* Status badge */}
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '10px',
                    padding: '10px 24px',
                    background: `${statusColor}08`,
                    border: `1px solid ${statusColor}30`,
                    borderRadius: '30px',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '14px',
                    color: statusColor,
                    fontWeight: '600',
                    letterSpacing: '1.5px',
                    transition: 'all 0.5s ease',
                    textShadow: `0 0 10px ${statusColor}40`,
                }}>
                    {statusText}
                </div>
            </div>

            {/* ===== Camera Scanner ===== */}
            <div style={{
                position: 'relative',
                width: '100%',
                maxWidth: '640px',
                margin: '0 auto',
                borderRadius: '20px',
                overflow: 'hidden',
                border: `2px solid ${guideColor}25`,
                boxShadow: `0 0 60px ${guideColor}10, 0 30px 80px rgba(0,0,0,0.5)`,
                transition: 'border-color 0.5s, box-shadow 0.5s',
                background: '#000',
            }}>
                <video
                    ref={videoRef}
                    style={{
                        width: '100%',
                        display: 'block',
                        transform: 'scaleX(-1)',
                        filter: 'brightness(1.05) contrast(1.05)',
                    }}
                    playsInline
                    muted
                />

                {/* ===== Overlay Layer ===== */}
                <div style={{
                    position: 'absolute', inset: 0, pointerEvents: 'none',
                }}>

                    {/* Dark vignette outside guide */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: 'radial-gradient(ellipse 52% 78% at center, transparent 48%, rgba(0,0,0,0.65) 100%)',
                    }} />

                    {/* ===== Main Guide Circle/Oval — fits full palm + fingers ===== */}
                    <div style={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '72%', height: '88%',
                        borderRadius: '44% 44% 40% 40%',
                        border: `2.5px ${isDetected ? 'solid' : 'dashed'} ${guideColor}`,
                        boxShadow: guideGlow,
                        transition: 'all 0.5s ease',
                    }}>
                        {/* Inner guide text */}
                        <div style={{
                            position: 'absolute', inset: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{
                                    fontSize: '56px',
                                    opacity: isDetected ? 0.08 : 0.2,
                                    display: 'block', marginBottom: '8px',
                                    filter: `drop-shadow(0 0 20px ${guideColor})`,
                                    transition: 'opacity 0.5s',
                                }}>
                                    {isDetected ? '✓' : handEmoji}
                                </span>
                                <span style={{
                                    fontFamily: 'var(--font-display)',
                                    fontSize: isDetected ? '13px' : '11px',
                                    color: guideColor,
                                    letterSpacing: '4px',
                                    textShadow: `0 0 15px ${guideColor}`,
                                    fontWeight: '700',
                                    transition: 'all 0.5s',
                                }}>
                                    {isDetected ? (
                                        <><span style={{ fontSize: '16px' }}>●</span> LOCKED</>
                                    ) : (
                                        <>{destinyHand} PALM<br />SCAN AREA</>
                                    )}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* ===== Rotating Sci-Fi Scanner Ring ===== */}
                    <div style={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: `translate(-50%, -50%) rotate(${scanAngle}deg)`,
                        width: '76%', height: '92%',
                        borderRadius: '50%',
                        border: '1px solid transparent',
                        borderTopColor: `${guideColor}50`,
                        borderBottomColor: `${guideColor}20`,
                        pointerEvents: 'none',
                        transition: 'border-color 0.5s',
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: `translate(-50%, -50%) rotate(${-scanAngle * 0.7}deg)`,
                        width: '80%', height: '95%',
                        borderRadius: '50%',
                        border: '1px solid transparent',
                        borderLeftColor: `${guideColor}30`,
                        borderRightColor: `${guideColor}15`,
                        pointerEvents: 'none',
                    }} />

                    {/* ===== Corner Brackets ===== */}
                    {[
                        { top: '4%', left: '10%', borderTop: `3px solid ${guideColor}`, borderLeft: `3px solid ${guideColor}` },
                        { top: '4%', right: '10%', borderTop: `3px solid ${guideColor}`, borderRight: `3px solid ${guideColor}` },
                        { bottom: '4%', left: '10%', borderBottom: `3px solid ${guideColor}`, borderLeft: `3px solid ${guideColor}` },
                        { bottom: '4%', right: '10%', borderBottom: `3px solid ${guideColor}`, borderRight: `3px solid ${guideColor}` },
                    ].map((style, i) => (
                        <div key={i} style={{
                            position: 'absolute',
                            width: '28px', height: '28px',
                            ...style,
                            filter: `drop-shadow(0 0 6px ${guideColor})`,
                            transition: 'all 0.5s',
                        }} />
                    ))}

                    {/* ===== Scan Line ===== */}
                    {cameraReady && (
                        <div style={{
                            position: 'absolute',
                            left: '12%', right: '12%',
                            height: '2px',
                            background: `linear-gradient(90deg, transparent, ${guideColor}80, transparent)`,
                            boxShadow: `0 0 20px ${guideColor}40, 0 0 40px ${guideColor}15`,
                            animation: 'scanLine 3s linear infinite',
                            transition: 'background 0.5s, box-shadow 0.5s',
                        }} />
                    )}

                    {/* ===== HUD Top ===== */}
                    <div style={{
                        position: 'absolute',
                        top: '14px', left: '16px', right: '16px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        fontFamily: 'var(--font-display)',
                        fontSize: '10px',
                        letterSpacing: '3px',
                    }}>
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            color: isDetected ? '#00ff88' : '#ff3333',
                            textShadow: isDetected ? '0 0 10px #00ff88' : '0 0 10px #ff3333',
                        }}>
                            <div style={{
                                width: '8px', height: '8px', borderRadius: '50%',
                                background: isDetected ? '#00ff88' : '#ff3333',
                                boxShadow: `0 0 10px ${isDetected ? '#00ff88' : '#ff3333'}`,
                                animation: 'breathe 1.5s ease-in-out infinite',
                            }} />
                            {isDetected ? 'LOCKED' : 'SCANNING'}
                        </div>
                        <div style={{ color: `${guideColor}80`, transition: 'color 0.5s' }}>
                            PALMVISION AI v2.0
                        </div>
                    </div>

                    {/* ===== HUD Bottom ===== */}
                    <div style={{
                        position: 'absolute',
                        bottom: '14px', left: '16px', right: '16px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
                        fontFamily: 'var(--font-ui)',
                        fontSize: '10px',
                        letterSpacing: '2px',
                        color: `${guideColor}60`,
                        transition: 'color 0.5s',
                    }}>
                        <div>
                            <div style={{ marginBottom: '4px' }}>TARGET: {destinyHand} PALM</div>
                            <div>GENDER: {gender?.toUpperCase()}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ marginBottom: '4px' }}>
                                CONFIDENCE: <span style={{ color: guideColor, fontWeight: '700' }}>{detectionConfidence}%</span>
                            </div>
                            <div>MODE: BIOMETRIC</div>
                        </div>
                    </div>

                    {/* ===== Detection Confidence Bar ===== */}
                    <div style={{
                        position: 'absolute',
                        bottom: '55px', left: '50%',
                        transform: 'translateX(-50%)',
                        width: '200px',
                    }}>
                        <div style={{
                            width: '100%', height: '3px',
                            background: 'rgba(255,255,255,0.06)',
                            borderRadius: '2px', overflow: 'hidden',
                        }}>
                            <div style={{
                                width: `${detectionConfidence}%`,
                                height: '100%',
                                background: `linear-gradient(90deg, ${guideColor}80, ${guideColor})`,
                                borderRadius: '2px',
                                transition: 'width 0.3s ease, background 0.5s',
                                boxShadow: `0 0 8px ${guideColor}60`,
                            }} />
                        </div>
                    </div>



                    {/* ===== Countdown overlay ===== */}
                    {countdown !== null && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'rgba(5,5,16,0.7)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 10,
                        }}>
                            <div key={countdown} style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: '140px', fontWeight: '900',
                                color: '#00ff88',
                                textShadow: '0 0 80px rgba(0,255,136,0.6), 0 0 160px rgba(0,255,136,0.2)',
                                animation: 'fadeInScale 0.4s ease-out',
                            }}>
                                {countdown}
                            </div>
                        </div>
                    )}

                    {/* ===== Flash ===== */}
                    {flash && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            background: 'linear-gradient(135deg, rgba(0,255,136,0.4), white)',
                            opacity: 0.9, zIndex: 20,
                            animation: 'fadeIn 0.1s ease-out',
                        }} />
                    )}

                    {/* ===== Validating overlay ===== */}
                    {isValidating && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                            gap: '20px',
                            background: 'rgba(5,5,16,0.85)',
                            backdropFilter: 'blur(12px)',
                            zIndex: 25,
                        }}>
                            <div style={{
                                width: '60px', height: '60px',
                                borderRadius: '50%',
                                border: '3px solid transparent',
                                borderTopColor: '#00f0ff',
                                borderRightColor: '#a855f7',
                                animation: 'spin 1s linear infinite',
                                boxShadow: '0 0 30px rgba(0,240,255,0.2)',
                            }} />
                            <div style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: '14px',
                                letterSpacing: '4px',
                                color: '#00f0ff',
                                textShadow: '0 0 15px rgba(0,240,255,0.5)',
                            }}>
                                VERIFYING PALM...
                            </div>
                            <div style={{
                                fontFamily: 'var(--font-ui)',
                                fontSize: '12px',
                                color: 'var(--text-secondary)',
                                letterSpacing: '1px',
                            }}>
                                AI is checking the image
                            </div>
                        </div>
                    )}

                    {/* ===== Validation Rejection overlay ===== */}
                    {validationError && !isValidating && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center',
                            gap: '16px',
                            background: 'rgba(5,5,16,0.88)',
                            backdropFilter: 'blur(12px)',
                            zIndex: 25,
                            padding: '24px',
                        }}>
                            {/* Rejected icon */}
                            <div style={{
                                width: '70px', height: '70px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, rgba(255,59,48,0.15), rgba(255,59,48,0.05))',
                                border: '2px solid rgba(255,59,48,0.4)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '32px',
                                boxShadow: '0 0 40px rgba(255,59,48,0.2)',
                                animation: 'pulseGlowPink 2s ease-in-out infinite',
                            }}>
                                ✕
                            </div>

                            <div style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: '16px',
                                letterSpacing: '4px',
                                color: '#ff3b30',
                                textShadow: '0 0 15px rgba(255,59,48,0.4)',
                                fontWeight: '700',
                            }}>
                                NOT A PALM
                            </div>

                            <div style={{
                                fontFamily: 'var(--font-ui)',
                                fontSize: '14px',
                                color: 'var(--text-secondary)',
                                textAlign: 'center',
                                lineHeight: '1.6',
                                maxWidth: '300px',
                            }}>
                                {validationError}
                            </div>

                            <button
                                onClick={() => {
                                    if (onRetake) onRetake()
                                }}
                                style={{
                                    marginTop: '8px',
                                    padding: '12px 32px',
                                    borderRadius: '14px',
                                    border: '1px solid rgba(0,240,255,0.3)',
                                    background: 'linear-gradient(135deg, rgba(0,240,255,0.12), rgba(0,240,255,0.04))',
                                    color: '#00f0ff',
                                    fontFamily: 'var(--font-display)',
                                    fontSize: '13px',
                                    fontWeight: '700',
                                    letterSpacing: '3px',
                                    cursor: 'pointer',
                                    boxShadow: '0 0 20px rgba(0,240,255,0.15)',
                                    transition: 'all 0.3s ease',
                                }}
                                onMouseOver={e => {
                                    e.target.style.boxShadow = '0 0 30px rgba(0,240,255,0.3)'
                                    e.target.style.borderColor = 'rgba(0,240,255,0.5)'
                                    e.target.style.transform = 'translateY(-2px)'
                                }}
                                onMouseOut={e => {
                                    e.target.style.boxShadow = '0 0 20px rgba(0,240,255,0.15)'
                                    e.target.style.borderColor = 'rgba(0,240,255,0.3)'
                                    e.target.style.transform = 'translateY(0)'
                                }}
                            >
                                📸 RETAKE PHOTO
                            </button>
                        </div>
                    )}
                </div>

                {/* Hidden canvases */}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                <canvas ref={detectionCanvasRef} style={{ display: 'none' }} />
            </div>

            {/* ===== Capture Button ===== */}
            <div style={{
                marginTop: '32px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
            }}>
                <button
                    onClick={captureImage}
                    disabled={!cameraReady || countdown !== null || !isDetected || isValidating || validationError}
                    style={{
                        width: '72px', height: '72px',
                        borderRadius: '50%',
                        background: isDetected
                            ? 'linear-gradient(135deg, rgba(0,255,136,0.15), rgba(0,255,136,0.05))'
                            : 'linear-gradient(135deg, rgba(0,240,255,0.08), rgba(0,240,255,0.02))',
                        border: `3px solid ${isDetected ? '#00ff88' : '#00f0ff40'}`,
                        cursor: isDetected ? 'pointer' : 'not-allowed',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.5s ease',
                        boxShadow: isDetected
                            ? '0 0 30px rgba(0,255,136,0.3), 0 0 60px rgba(0,255,136,0.1), inset 0 0 20px rgba(0,255,136,0.05)'
                            : '0 0 15px rgba(0,240,255,0.1)',
                        opacity: isDetected ? 1 : 0.5,
                        position: 'relative',
                    }}
                >
                    {/* Inner circle */}
                    <div style={{
                        width: '48px', height: '48px',
                        borderRadius: '50%',
                        background: isDetected
                            ? 'linear-gradient(135deg, #00ff88, #00d4aa)'
                            : 'linear-gradient(135deg, #00f0ff20, #00f0ff10)',
                        transition: 'background 0.5s',
                    }} />
                    {/* Rotating ring around button */}
                    {isDetected && (
                        <div style={{
                            position: 'absolute', inset: '-6px',
                            borderRadius: '50%',
                            border: '2px solid transparent',
                            borderTopColor: 'rgba(0,255,136,0.5)',
                            animation: 'spin 2s linear infinite',
                        }} />
                    )}
                </button>
                <span style={{
                    fontFamily: 'var(--font-ui)',
                    fontSize: '13px',
                    color: statusColor,
                    letterSpacing: '3px',
                    textTransform: 'uppercase',
                    fontWeight: '600',
                    transition: 'color 0.5s',
                    textShadow: `0 0 8px ${statusColor}30`,
                }}>
                    {!cameraReady
                        ? '⏳ INITIALIZING SCANNER...'
                        : countdown !== null
                            ? '◉ CAPTURING...'
                            : isDetected
                                ? '◉ TAP TO SCAN'
                                : isWrongObject
                                    ? `🖐️ ADJUST YOUR ${destinyHand} PALM`
                                    : '◎ AWAITING PALM...'}
                </span>
            </div>

            {/* ===== Tips ===== */}
            <div
                className="glass-card"
                style={{
                    maxWidth: '540px', margin: '32px auto 0',
                    padding: '20px 28px',
                    animation: 'fadeInUp 0.6s ease-out 0.4s both',
                }}
            >
                <div style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '11px', letterSpacing: '3px',
                    marginBottom: '14px',
                    color: 'var(--neon-cyan)',
                }}>
                    ◈ SCANNER PROTOCOL ◈
                </div>
                <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                }}>
                    {[
                        ['🔆', 'Bright lighting'],
                        ['🖐️', 'Fingers spread open'],
                        [isFemale ? '🤚' : '✋', `Show ${destinyHand} palm`],
                        ['📐', 'Fill the scan zone'],
                    ].map(([icon, text], i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '14px' }}>{icon}</span>
                            {text}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
