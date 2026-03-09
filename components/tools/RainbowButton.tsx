'use client'

type RainbowButtonProps = {
  isActive: boolean
  onToggle: () => void
}

export default function RainbowButton({ isActive, onToggle }: RainbowButtonProps) {
  return (
    <button
      onClick={onToggle}
      title="Rainbow Brush"
      aria-label="Rainbow Brush"
      className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl text-2xl transition-all active:scale-90 ${
        isActive
          ? 'bg-pink-500 text-white shadow-lg'
          : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-pink-300'
      }`}
    >
      <span>🌈</span>
      <span className="text-[10px] mt-0.5 font-semibold">Rainbow</span>
    </button>
  )
}
