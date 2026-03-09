'use client'

import { useCallback, useRef } from 'react'
import { getPointerPosition, type Point } from '@/lib/canvasUtils'

type UseCanvasEventsProps = {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  activeTool: 'brush' | 'eraser' | 'stamp'
  isDrawing: boolean
  onStartStroke: (point: Point) => void
  onContinueStroke: (point: Point) => void
  onEndStroke: () => void
  onPlaceStamp: (x: number, y: number) => void
}

export function useCanvasEvents({
  canvasRef,
  activeTool,
  isDrawing,
  onStartStroke,
  onContinueStroke,
  onEndStroke,
  onPlaceStamp,
}: UseCanvasEventsProps) {
  const rafPending = useRef(false)
  const latestPoint = useRef<Point | null>(null)

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary) return
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.setPointerCapture(e.pointerId)

    const { x, y } = getPointerPosition(e, canvas)
    const pressure = e.pressure || 0.5
    const point: Point = [x, y, pressure]

    if (activeTool === 'stamp') {
      onPlaceStamp(x, y)
    } else {
      onStartStroke(point)
    }
  }, [canvasRef, activeTool, onStartStroke, onPlaceStamp])

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary || !isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return

    const { x, y } = getPointerPosition(e, canvas)
    const pressure = e.pressure || 0.5
    latestPoint.current = [x, y, pressure]

    if (!rafPending.current) {
      rafPending.current = true
      requestAnimationFrame(() => {
        if (latestPoint.current) {
          onContinueStroke(latestPoint.current)
        }
        rafPending.current = false
      })
    }
  }, [canvasRef, isDrawing, onContinueStroke])

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary) return
    onEndStroke()
  }, [onEndStroke])

  const handlePointerLeave = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary) return
    if (isDrawing) onEndStroke()
  }, [isDrawing, onEndStroke])

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerLeave: handlePointerLeave,
  }
}
