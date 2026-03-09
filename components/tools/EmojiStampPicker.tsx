'use client'

import { EMOJI_STAMPS } from '@/lib/constants'

type EmojiStampPickerProps = {
  activeEmoji: string | null
  onEmojiSelect: (emoji: string) => void
}

export default function EmojiStampPicker({ activeEmoji, onEmojiSelect }: EmojiStampPickerProps) {
  return (
    <div className="flex items-center gap-1.5">
      {EMOJI_STAMPS.map(({ emoji, label }) => (
        <button
          key={emoji}
          onClick={() => onEmojiSelect(emoji)}
          title={label}
          aria-label={`Stamp: ${label}`}
          className={`flex items-center justify-center w-12 h-12 rounded-2xl text-2xl transition-all active:scale-90 ${
            activeEmoji === emoji
              ? 'bg-yellow-300 shadow-lg scale-110'
              : 'bg-white border-2 border-gray-200 hover:border-yellow-300'
          }`}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}
