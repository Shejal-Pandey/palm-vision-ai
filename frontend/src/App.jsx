import React, { useState, useCallback } from 'react'
import Background from './components/Background'
import Navbar from './components/Navbar'
import ModeSelector from './components/ModeSelector'
import ProgressStepper from './components/ProgressStepper'
import UserInfoStep from './components/UserInfoStep'
import GenderStep from './components/GenderStep'
import CameraStep from './components/CameraStep'
import ResultStep from './components/ResultStep'
import OracleChat from './components/OracleChat'
import CompatibilityReading from './components/CompatibilityReading'
import { saveReading, downloadReadingPDF } from './components/ReadingHistory'

const STEPS = ['Details', 'Gender', 'Scan', 'Reading']

function App() {
    // 'select' = mode selector, 'solo' = solo reading, 'compatibility' = compatibility reading
    const [appMode, setAppMode] = useState('select')
    const [currentStep, setCurrentStep] = useState(0)
    const [userData, setUserData] = useState({
        name: '',
        age: '',
        dob: '',
        gender: null,
        capturedImage: null,
    })
    const [reading, setReading] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState(null)
    const [language, setLanguage] = useState('english')
    const [isValidating, setIsValidating] = useState(false)
    const [validationError, setValidationError] = useState(null)

    const handleSelectMode = useCallback((mode) => {
        setAppMode(mode)
        if (mode === 'solo') {
            setCurrentStep(0)
        }
    }, [])

    const handleGoHome = useCallback(() => {
        setAppMode('select')
        setCurrentStep(0)
        setUserData({ name: '', age: '', dob: '', gender: null, capturedImage: null })
        setReading(null)
        setError(null)
        setIsLoading(false)
        setIsValidating(false)
        setValidationError(null)
    }, [])

    const handleUserInfoSubmit = useCallback((info) => {
        setUserData(prev => ({ ...prev, ...info }))
        setCurrentStep(1)
    }, [])

    const handleGenderSelect = useCallback((gender) => {
        setUserData(prev => ({ ...prev, gender }))
        setCurrentStep(2)
    }, [])

    const handleCapture = useCallback(async (imageDataUrl) => {
        setUserData(prev => ({ ...prev, capturedImage: imageDataUrl }))
        setValidationError(null)
        setIsValidating(true)

        try {
            const validateResponse = await fetch('/api/validate-palm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imageDataUrl }),
            })

            if (validateResponse.ok) {
                const validateData = await validateResponse.json()
                if (!validateData.is_valid) {
                    setIsValidating(false)
                    setValidationError(validateData.message || 'This does not appear to be a human palm.')
                    return
                }
            }

            setIsValidating(false)
            setIsLoading(true)
            setError(null)
            setCurrentStep(3)

            const response = await fetch('/api/analyze-palm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    image: imageDataUrl,
                    name: userData.name,
                    age: userData.age,
                    dob: userData.dob,
                    gender: userData.gender,
                    language: 'english',
                }),
            })

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}))
                throw new Error(errData.detail || 'Failed to analyze palm. Please try again.')
            }

            const data = await response.json()
            setReading(data.reading)
            setLanguage('english')

            saveReading(
                { ...userData, capturedImage: imageDataUrl },
                data.reading,
                'english'
            )
        } catch (err) {
            setIsValidating(false)
            setError(err.message)
            if (!reading) setCurrentStep(3)
        } finally {
            setIsLoading(false)
        }
    }, [userData])

    const handleTranslate = useCallback(async (lang) => {
        setIsLoading(true)
        setError(null)
        setLanguage(lang)

        try {
            const response = await fetch('/api/analyze-palm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    image: userData.capturedImage,
                    name: userData.name,
                    age: userData.age,
                    dob: userData.dob,
                    gender: userData.gender,
                    language: lang,
                }),
            })

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}))
                throw new Error(errData.detail || 'Failed to translate reading.')
            }

            const data = await response.json()
            setReading(data.reading)
        } catch (err) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }, [userData])

    const handleReset = useCallback(() => {
        setCurrentStep(0)
        setUserData({ name: '', age: '', dob: '', gender: null, capturedImage: null })
        setReading(null)
        setError(null)
        setIsLoading(false)
        setIsValidating(false)
        setValidationError(null)
    }, [])

    const handleRetake = useCallback(() => {
        setCurrentStep(2)
        setReading(null)
        setError(null)
        setIsLoading(false)
        setIsValidating(false)
        setValidationError(null)
        setUserData(prev => ({ ...prev, capturedImage: null }))
    }, [])

    const handleDownloadPDF = useCallback(() => {
        if (reading && userData) {
            downloadReadingPDF({
                name: userData.name,
                age: userData.age,
                dob: userData.dob,
                gender: userData.gender,
                reading,
                palmImage: userData.capturedImage,
                timestamp: new Date().toISOString(),
            })
        }
    }, [reading, userData])

    return (
        <>
            <Background />
            <Navbar appMode={appMode} onGoHome={handleGoHome} />

            {/* MODE SELECTOR — Landing Page */}
            {appMode === 'select' && (
                <div className="page-container" style={{ paddingTop: '100px' }}>
                    <ModeSelector onSelectMode={handleSelectMode} />
                </div>
            )}

            {/* SOLO READING FLOW */}
            {appMode === 'solo' && (
                <div className="page-container" style={{ paddingTop: '100px' }}>
                    <ProgressStepper steps={STEPS} currentStep={currentStep} />

                    {currentStep === 0 && (
                        <UserInfoStep onSubmit={handleUserInfoSubmit} initialData={userData} />
                    )}

                    {currentStep === 1 && (
                        <GenderStep onSelect={handleGenderSelect} />
                    )}

                    {currentStep === 2 && (
                        <CameraStep
                            gender={userData.gender}
                            onCapture={handleCapture}
                            onRetake={handleRetake}
                            isValidating={isValidating}
                            validationError={validationError}
                        />
                    )}

                    {currentStep === 3 && (
                        <ResultStep
                            reading={reading}
                            isLoading={isLoading}
                            error={error}
                            userData={userData}
                            onReset={handleReset}
                            onRetake={handleRetake}
                            onTranslate={handleTranslate}
                            onDownloadPDF={handleDownloadPDF}
                            currentLanguage={language}
                        />
                    )}
                </div>
            )}

            {/* COMPATIBILITY READING FLOW */}
            {appMode === 'compatibility' && (
                <div className="page-container" style={{ paddingTop: '100px' }}>
                    <CompatibilityReading isFullPage={true} onGoHome={handleGoHome} />
                </div>
            )}

            {/* Oracle Chat — only visible when reading is available in solo mode */}
            {reading && appMode === 'solo' && currentStep === 3 && (
                <OracleChat
                    reading={reading}
                    userData={userData}
                    currentLanguage={language}
                />
            )}
        </>
    )
}

export default App
