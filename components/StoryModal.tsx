'use client'

import { useEffect, useState } from 'react'

type StoryModalProps = {
  story: string
  onClose: () => void
}

export default function StoryModal({ story, onClose }: StoryModalProps) {
  const [speaking, setSpeaking] = useState(false)

  const readStory = () => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(story)

    // Pick a female voice
    const voices = window.speechSynthesis.getVoices()
    const femaleVoice =
      voices.find(v => /samantha/i.test(v.name)) ||           // macOS/iOS
      voices.find(v => /google uk english female/i.test(v.name)) ||
      voices.find(v => /microsoft zira/i.test(v.name)) ||     // Windows
      voices.find(v => /microsoft aria/i.test(v.name)) ||
      voices.find(v => /karen/i.test(v.name)) ||
      voices.find(v => /victoria/i.test(v.name)) ||
      voices.find(v => /female/i.test(v.name)) ||
      voices.find(v => v.name.toLowerCase().includes('woman')) ||
      null

    if (femaleVoice) utterance.voice = femaleVoice

    utterance.rate = 0.60      // slow and clear
    utterance.pitch = 1.25     // warm, feminine tone
    utterance.volume = 1

    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  // Auto-read when story appears — wait for voices to load first
  useEffect(() => {
    const speak = () => setTimeout(readStory, 400)

    if (window.speechSynthesis.getVoices().length > 0) {
      speak()
    } else {
      window.speechSynthesis.onvoiceschanged = speak
    }

    return () => {
      window.speechSynthesis?.cancel()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story])

  const handleClose = () => {
    window.speechSynthesis?.cancel()
    onClose()
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 flex flex-col items-center gap-4 border-4 border-purple-300">
        <div className="text-4xl">{speaking ? '🔊' : '📖'}✨</div>
        <h2 className="text-xl font-bold text-purple-600 text-center">Your Story!</h2>
        <p className="text-gray-700 text-base leading-relaxed text-center font-medium">{story}</p>
        <div className="flex gap-3 mt-2">
          <button
            onClick={readStory}
            className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold px-5 py-2 rounded-full shadow active:scale-95 transition-all"
          >
            {speaking ? '🔊 Reading...' : '🔊 Read Again'}
          </button>
          <button
            onClick={handleClose}
            className="bg-gradient-to-r from-pink-400 to-purple-500 text-white font-bold px-5 py-2 rounded-full shadow active:scale-95 transition-all"
          >
            Awesome! 🎨
          </button>
        </div>
      </div>
    </div>
  )
}
