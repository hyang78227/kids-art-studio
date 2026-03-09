'use client'

import { BRUSH_SIZES } from '@/lib/constants'

type BrushSizePickerProps = {
  brushSize: number
  onSizeSelect: (size: number) => void
}

export default function BrushSizePicker({ brushSize, onSizeSelect }: BrushSizePickerProps) {
  return (
    <div className="flex items-center gap-2">
      {BRUSH_SIZES.map((size) => {
        const dotSize = size + 10
        const isActive = brushSize === size
        return (
          <button
            key={size}
            title={`Brush size ${size}`}
            onClick={() => onSizeSelect(size)}
            className="flex items-center justify-center transition-transform active:scale-90"
            style={{ width: 40, height: 40 }}
            aria-label={`Brush size ${size}`}
          >
            <span
              className="rounded-full block"
              style={{
                width: dotSize,
                height: dotSize,
                backgroundColor: '#1A1A1A',
                outline: isActive ? '2.5px solid #6366f1' : '2px solid transparent',
                outlineOffset: 2,
              }}
            />
          </button>
        )
      })}
    </div>
  )
}
