'use client'

import { useState } from 'react'

type SaveButtonProps = {
  onSave: () => void
}

export default function SaveButton({ onSave }: SaveButtonProps) {
  const [saved, setSaved] = useState(false)

  const handleClick = () => {
    onSave()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <button
      onClick={handleClick}
      title="Save drawing"
      aria-label="Save drawing"
      className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl text-2xl transition-all active:scale-90 ${
        saved
          ? 'bg-green-400 text-white shadow-lg'
          : 'bg-white border-2 border-gray-200 hover:border-green-400 text-gray-700'
      }`}
    >
      <span>{saved ? '✅' : '💾'}</span>
      <span className={`text-[10px] mt-0.5 font-semibold ${saved ? 'text-white' : 'text-gray-500'}`}>
        {saved ? 'Saved!' : 'Save'}
      </span>
    </button>
  )
}
