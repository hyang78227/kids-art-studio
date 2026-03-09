'use client'

import { COLORS } from '@/lib/constants'

type ColorPaletteProps = {
  activeColor: string
  onColorSelect: (color: string) => void
}

export default function ColorPalette({ activeColor, onColorSelect }: ColorPaletteProps) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {COLORS.map(({ hex, label }) => (
        <button
          key={hex}
          title={label}
          onClick={() => onColorSelect(hex)}
          className="rounded-full transition-transform active:scale-90"
          style={{
            width: 36,
            height: 36,
            backgroundColor: hex,
            border: activeColor === hex
              ? '3px solid #6366f1'
              : hex === '#FFFFFF'
              ? '2px solid #d1d5db'
              : '2px solid transparent',
            boxShadow: activeColor === hex ? '0 0 0 2px white, 0 0 0 4px #6366f1' : 'none',
          }}
          aria-label={label}
        />
      ))}
    </div>
  )
}
