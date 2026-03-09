'use client'

type ClearButtonProps = {
  onClear: () => void
}

export default function ClearButton({ onClear }: ClearButtonProps) {
  const handleClick = () => {
    if (window.confirm('Start a new drawing? Your current artwork will be cleared.')) {
      onClear()
    }
  }

  return (
    <button
      onClick={handleClick}
      title="Clear canvas"
      aria-label="Clear canvas"
      className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl text-2xl bg-white border-2 border-gray-200 hover:border-red-300 text-gray-700 transition-all active:scale-90"
    >
      <span>🗑️</span>
      <span className="text-[10px] mt-0.5 font-semibold text-gray-500">Clear</span>
    </button>
  )
}
