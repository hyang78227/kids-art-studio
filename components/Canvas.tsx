'use client'

import { useEffect, useRef } from 'react'
import { useCanvasEvents } from '@/hooks/useCanvasEvents'
import { type Point } from '@/lib/canvasUtils'

type CanvasProps = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  activeTool: 'brush' | 'eraser' | 'stamp' | 'rainbow'
  isDrawing: boolean
  onStartStroke: (point: Point) => void
  onContinueStroke: (point: Point) => void
  onEndStroke: () => void
  onPlaceStamp: (x: number, y: number) => void
  onReady: () => void
}

export default function Canvas({
  canvasRef,
  activeTool,
  isDrawing,
  onStartStroke,
  onContinueStroke,
  onEndStroke,
  onPlaceStamp,
  onReady,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const setupCanvas = () => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const dpr = window.devicePixelRatio || 1
    const { width, height } = container.getBoundingClientRect()

    canvas.width = width * dpr
    canvas.height = height * dpr

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.scale(dpr, dpr)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, width, height)
  }

  useEffect(() => {
    setupCanvas()
    onReady()

    const handleResize = () => setupCanvas()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const cursorStyle =
    activeTool === 'eraser'
      ? 'cursor-cell'
      : activeTool === 'stamp'
      ? 'cursor-crosshair'
      : 'cursor-crosshair'

  const pointerEvents = useCanvasEvents({
    canvasRef,
    activeTool,
    isDrawing,
    onStartStroke,
    onContinueStroke,
    onEndStroke,
    onPlaceStamp,
  })

  return (
    <div ref={containerRef} className="w-full h-full">
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${cursorStyle} touch-none`}
        style={{ touchAction: 'none' }}
        {...pointerEvents}
      />
    </div>
  )
}
