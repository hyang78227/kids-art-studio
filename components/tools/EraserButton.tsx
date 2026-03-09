'use client'

type EraserButtonProps = {
  isActive: boolean
  onToggle: () => void
}

export default function EraserButton({ isActive, onToggle }: EraserButtonProps) {
  return (
    <button
      onClick={onToggle}
      title="Eraser"
      aria-label="Eraser"
      className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl text-2xl transition-all active:scale-90 ${
        isActive
          ? 'bg-indigo-500 text-white shadow-lg'
          : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-indigo-300'
      }`}
    >
      <span>🧹</span>
      <span className="text-[10px] mt-0.5 font-semibold">Erase</span>
    </button>
  )
}
