'use client'

import { useState, useRef } from 'react'

const COLORING_PAGES = [
  { id: 'sun',       label: '☀️ Sun',       src: '/coloring/sun.svg' },
  { id: 'flower',    label: '🌸 Flower',    src: '/coloring/flower.svg' },
  { id: 'butterfly', label: '🦋 Butterfly', src: '/coloring/butterfly.svg' },
  { id: 'house',     label: '🏠 House',     src: '/coloring/house.svg' },
  { id: 'star',      label: '⭐ Star',      src: '/coloring/star.svg' },
  { id: 'fish',      label: '🐟 Fish',      src: '/coloring/fish.svg' },
]

type ColoringPagePickerProps = {
  activePage: string | null
  onSelect: (src: string | null) => void
}

export default function ColoringPagePicker({ activePage, onSelect }: ColoringPagePickerProps) {
  const [open, setOpen] = useState(false)
  const [aiPrompt, setAiPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [aiError, setAiError] = useState('')
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setAiError('Voice not supported. Please use Chrome or Safari.')
      return
    }

    setAiError('')
    setAiPrompt('')

    const recognition: SpeechRecognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.continuous = true       // keep listening until tapped to stop
    recognition.interimResults = true   // show words as they come in

    recognition.onstart = () => setListening(true)

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join(' ')
      setAiPrompt(transcript)
      setAiError('')
    }

    recognition.onend = () => setListening(false)

    recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
      setListening(false)
      if (e.error === 'not-allowed' || e.error === 'permission-denied') {
        setAiError('Microphone blocked! Please allow microphone access in your browser settings.')
      } else if (e.error === 'no-speech') {
        setAiError('No speech heard. Tap the mic and speak clearly!')
      } else if (e.error === 'audio-capture') {
        setAiError('No microphone found. Please check your device.')
      } else if (e.error === 'network') {
        setAiError('Network error. Please check your connection.')
      } else {
        setAiError(`Error: ${e.error}. Please try again.`)
      }
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setAiError('Could not start microphone. Try refreshing the page.')
    }
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  const generateColoringPage = async () => {
    if (!aiPrompt.trim()) return
    setGenerating(true)
    setAiError('')
    try {
      const res = await fetch('/api/coloring-page', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt.trim() }),
      })

      if (!res.ok) {
        const err = await res.json()
        setAiError(err.error || 'Server error. Try again!')
        return
      }

      const data = await res.json()

      if (data.svg) {
        // Use base64 data URL — works reliably across all browsers
        const base64 = btoa(unescape(encodeURIComponent(data.svg)))
        const dataUrl = `data:image/svg+xml;base64,${base64}`
        onSelect(dataUrl)
        setOpen(false)
        setAiPrompt('')
      } else {
        setAiError(data.error || 'No image returned. Try again!')
      }
    } catch (e) {
      console.error('Coloring page error:', e)
      setAiError('Something went wrong. Check console for details.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        title="Coloring Pages"
        className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl text-2xl transition-all active:scale-90 ${
          activePage
            ? 'bg-green-500 text-white shadow-lg'
            : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-green-300'
        }`}
      >
        <span>🖍️</span>
        <span className="text-[10px] mt-0.5 font-semibold">Color</span>
      </button>

      {open && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-2xl border-2 border-purple-200 p-3 z-50 w-72">
          <p className="text-center text-xs font-bold text-purple-600 mb-2">Pick a Coloring Page!</p>

          {/* Pre-made pages */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {COLORING_PAGES.map(page => (
              <button
                key={page.id}
                onClick={() => {
                  onSelect(activePage === page.src ? null : page.src)
                  setOpen(false)
                }}
                className={`flex flex-col items-center p-1 rounded-xl border-2 transition-all active:scale-95 ${
                  activePage === page.src
                    ? 'border-green-400 bg-green-50'
                    : 'border-gray-200 hover:border-purple-300 bg-white'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={page.src} alt={page.label} className="w-16 h-16 object-contain" />
                <span className="text-[9px] font-semibold text-gray-600 mt-0.5">{page.label}</span>
              </button>
            ))}
          </div>

          {/* AI Voice generator */}
          <div className="border-t-2 border-purple-100 pt-3">
            <p className="text-center text-xs font-bold text-pink-500 mb-1">✨ Tell AI Your Story!</p>
            <p className="text-center text-[10px] text-gray-500 mb-3">
              Tap the mic 🎤 and tell a story — AI will draw the scene!
            </p>

            {/* Mic button */}
            <div className="flex justify-center mb-3">
              <button
                onClick={listening ? stopListening : startListening}
                className={`w-16 h-16 rounded-full text-3xl shadow-lg transition-all active:scale-95 flex items-center justify-center ${
                  listening
                    ? 'bg-red-400 text-white animate-pulse'
                    : 'bg-gradient-to-br from-pink-400 to-purple-500 text-white'
                }`}
              >
                {listening ? '⏹️' : '🎤'}
              </button>
            </div>

            {listening && (
              <p className="text-center text-xs text-red-400 font-bold mb-2 animate-pulse">
                🔴 Listening... tell your story!
              </p>
            )}

            {/* Transcript / text input */}
            <textarea
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
              placeholder="Your story will appear here... or type it!"
              rows={3}
              className="w-full border-2 border-purple-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-400 mb-2 resize-none"
            />

            <button
              onClick={generateColoringPage}
              disabled={generating || !aiPrompt.trim()}
              className="w-full bg-gradient-to-r from-pink-400 to-purple-500 text-white font-bold py-2 rounded-xl text-sm active:scale-95 transition-all disabled:opacity-50"
            >
              {generating ? '✨ Drawing your scene...' : '🎨 Draw My Scene!'}
            </button>
            {aiError && <p className="text-center text-[10px] text-red-400 mt-1">{aiError}</p>}
          </div>

          {activePage && (
            <button
              onClick={() => { onSelect(null); setOpen(false) }}
              className="mt-2 w-full text-xs font-bold text-red-400 hover:text-red-600 py-1"
            >
              ✕ Remove Coloring Page
            </button>
          )}
        </div>
      )}
    </div>
  )
}
