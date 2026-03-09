'use client'

import Image from 'next/image'
import { useCallback, useState } from 'react'
import Canvas from './Canvas'
import Toolbar from './Toolbar'
import StoryModal from './StoryModal'
import { useDrawing } from '@/hooks/useDrawing'

export default function DrawingApp() {
  const {
    state,
    canvasRef,
    dispatch,
    startStroke,
    continueStroke,
    endStroke,
    placeStamp,
    clearCanvas,
    downloadPNG,
  } = useDrawing()

  const handleColorSelect = useCallback((color: string) => {
    dispatch({ type: 'SET_COLOR', color })
  }, [dispatch])

  const handleSizeSelect = useCallback((size: number) => {
    dispatch({ type: 'SET_BRUSH_SIZE', size })
  }, [dispatch])

  const handleEraserToggle = useCallback(() => {
    dispatch({ type: 'SET_TOOL', tool: state.activeTool === 'eraser' ? 'brush' : 'eraser' })
  }, [dispatch, state.activeTool])

  const handleRainbowToggle = useCallback(() => {
    dispatch({ type: 'SET_TOOL', tool: state.activeTool === 'rainbow' ? 'brush' : 'rainbow' })
  }, [dispatch, state.activeTool])

  const handleEmojiSelect = useCallback((emoji: string) => {
    dispatch({ type: 'SET_EMOJI', emoji })
  }, [dispatch])

  const handleReady = useCallback(() => {
    // Canvas is initialized and ready
  }, [])

  const [bannerOpen, setBannerOpen] = useState(true)
  const [activeColoringPage, setActiveColoringPage] = useState<string | null>(null)
  const [story, setStory] = useState<string | null>(null)
  const [loadingStory, setLoadingStory] = useState(false)

  const handleTellStory = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    setLoadingStory(true)
    try {
      const dataURL = canvas.toDataURL('image/png')
      const imageData = dataURL.replace(/^data:image\/png;base64,/, '')
      const res = await fetch('/api/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageData }),
      })
      const data = await res.json()
      setStory(data.story || 'Once upon a time, a magical drawing came to life...')
    } catch {
      setStory('Once upon a time, a magical drawing came to life...')
    } finally {
      setLoadingStory(false)
    }
  }, [canvasRef])

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Header */}
      {bannerOpen ? (
        <header className="flex-shrink-0 relative flex items-center justify-center gap-4 py-2 px-4 pr-40 bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400">
          <Image
            src="/Jiao_Jayson.jpg"
            alt="Jayson and Jiao"
            width={140}
            height={140}
            className="rounded-full object-cover border-2 border-white shadow -rotate-90 flex-shrink-0"
          />
          <div className="flex flex-col items-center leading-tight">
            <h1 className="text-white font-bold text-2xl tracking-wide drop-shadow">
              🎨 Jayson and Jiao Miller Art Studio
            </h1>
            <p className="text-white text-lg font-semibold tracking-wide drop-shadow self-end pr-1">
              — From Mommy with Love 💕
            </p>
          </div>
          <div
            className="flex-shrink-0 overflow-hidden shadow"
            style={{
              width: 160,
              height: 160,
              clipPath: 'path("M 16 48 A 32 32 0 0 1 80 48 A 32 32 0 0 1 144 48 Q 144 96 80 144 Q 16 96 16 48 Z")',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/Jiao_Jayson2.jpg"
              alt="Jayson and Jiao"
              className="w-full h-full object-cover"
            />
          </div>
          <button
            onClick={() => setBannerOpen(false)}
            className="absolute top-2 right-2 text-white text-xl font-bold bg-white/20 hover:bg-white/40 rounded-full w-8 h-8 flex items-center justify-center shadow"
            title="Close banner"
          >
            ×
          </button>
        </header>
      ) : (
        <div className="flex-shrink-0 flex justify-center">
          <button
            onClick={() => setBannerOpen(true)}
            className="text-xs font-semibold text-purple-500 hover:text-pink-500 px-3 py-0.5 bg-purple-100 hover:bg-pink-100 rounded-b-lg shadow transition-colors"
          >
            🎨 Show Welcome
          </button>
        </div>
      )}

      {/* Canvas */}
      <main className="flex-1 overflow-hidden relative bg-white">
        {state.activeTool === 'stamp' && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-yellow-300 text-yellow-900 text-sm font-bold px-4 py-1 rounded-full shadow pointer-events-none">
            Tap the canvas to place {state.activeEmoji}
          </div>
        )}
        <Canvas
          canvasRef={canvasRef}
          activeTool={state.activeTool}
          isDrawing={state.isDrawing}
          onStartStroke={startStroke}
          onContinueStroke={continueStroke}
          onEndStroke={endStroke}
          onPlaceStamp={placeStamp}
          onReady={handleReady}
        />
        {activeColoringPage && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={activeColoringPage}
            alt="Coloring page"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ objectFit: 'fill' }}
          />
        )}

        {/* Tell My Story button */}
        <button
          onClick={handleTellStory}
          disabled={loadingStory}
          className="absolute bottom-4 right-4 z-10 bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold px-4 py-2 rounded-full shadow-lg active:scale-95 transition-all disabled:opacity-60 text-sm"
        >
          {loadingStory ? '✨ Writing...' : '📖 Tell My Story!'}
        </button>

        {/* Story modal */}
        {story && <StoryModal story={story} onClose={() => setStory(null)} />}
      </main>

      {/* Toolbar */}
      <Toolbar
        activeTool={state.activeTool}
        activeColor={state.activeColor}
        brushSize={state.brushSize}
        activeEmoji={state.activeEmoji}
        onColorSelect={handleColorSelect}
        onSizeSelect={handleSizeSelect}
        onEraserToggle={handleEraserToggle}
        onRainbowToggle={handleRainbowToggle}
        activeColoringPage={activeColoringPage}
        onColoringPageSelect={setActiveColoringPage}
        onEmojiSelect={handleEmojiSelect}
        onClear={clearCanvas}
        onSave={downloadPNG}
      />
    </div>
  )
}
