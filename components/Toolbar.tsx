'use client'

import ColorPalette from './tools/ColorPalette'
import BrushSizePicker from './tools/BrushSizePicker'
import EraserButton from './tools/EraserButton'
import RainbowButton from './tools/RainbowButton'
import EmojiStampPicker from './tools/EmojiStampPicker'
import ColoringPagePicker from './tools/ColoringPagePicker'
import ClearButton from './tools/ClearButton'
import SaveButton from './tools/SaveButton'

type ToolbarProps = {
  activeTool: 'brush' | 'eraser' | 'stamp' | 'rainbow'
  activeColor: string
  brushSize: number
  activeEmoji: string | null
  onColorSelect: (color: string) => void
  onSizeSelect: (size: number) => void
  onEraserToggle: () => void
  onRainbowToggle: () => void
  onEmojiSelect: (emoji: string) => void
  onClear: () => void
  onSave: () => void
  activeColoringPage: string | null
  onColoringPageSelect: (src: string | null) => void
}

export default function Toolbar({
  activeTool,
  activeColor,
  brushSize,
  activeEmoji,
  onColorSelect,
  onSizeSelect,
  onEraserToggle,
  onRainbowToggle,
  onEmojiSelect,
  onClear,
  onSave,
  activeColoringPage,
  onColoringPageSelect,
}: ToolbarProps) {
  return (
    <div className="w-full bg-purple-50 border-t-2 border-purple-200 px-3 py-2">
      {/* Top row: colors */}
      <div className="flex items-center justify-center mb-2">
        <ColorPalette activeColor={activeColor} onColorSelect={onColorSelect} />
      </div>

      {/* Bottom row: tools */}
      <div className="flex items-center justify-between gap-2">
        <BrushSizePicker brushSize={brushSize} onSizeSelect={onSizeSelect} />

        <div className="flex items-center gap-1.5">
          <EraserButton isActive={activeTool === 'eraser'} onToggle={onEraserToggle} />
          <RainbowButton isActive={activeTool === 'rainbow'} onToggle={onRainbowToggle} />
        </div>

        <EmojiStampPicker activeEmoji={activeEmoji} onEmojiSelect={onEmojiSelect} />
        <ColoringPagePicker activePage={activeColoringPage} onSelect={onColoringPageSelect} />

        <div className="flex items-center gap-1.5">
          <ClearButton onClear={onClear} />
          <SaveButton onSave={onSave} />
        </div>
      </div>
    </div>
  )
}
