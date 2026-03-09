'use client'

import { useReducer, useRef, useCallback } from 'react'
import {
  DEFAULT_COLOR,
  DEFAULT_BRUSH_SIZE,
  ERASER_SIZE_MULTIPLIER,
  DEFAULT_STAMP_FONT_SIZE,
} from '@/lib/constants'
import {
  type Point,
  drawSmoothStroke,
  drawSegment,
  placeEmoji,
  exportAsPNG,
} from '@/lib/canvasUtils'

type Tool = 'brush' | 'eraser' | 'stamp' | 'rainbow'

type DrawingState = {
  activeTool: Tool
  activeColor: string
  brushSize: number
  activeEmoji: string | null
  isDrawing: boolean
  currentStrokePoints: Point[]
}

type Action =
  | { type: 'SET_TOOL'; tool: Tool }
  | { type: 'SET_COLOR'; color: string }
  | { type: 'SET_BRUSH_SIZE'; size: number }
  | { type: 'SET_EMOJI'; emoji: string }
  | { type: 'START_DRAWING' }
  | { type: 'ADD_POINT'; point: Point }
  | { type: 'END_DRAWING' }

const initialState: DrawingState = {
  activeTool: 'brush',
  activeColor: DEFAULT_COLOR,
  brushSize: DEFAULT_BRUSH_SIZE,
  activeEmoji: null,
  isDrawing: false,
  currentStrokePoints: [],
}

function reducer(state: DrawingState, action: Action): DrawingState {
  switch (action.type) {
    case 'SET_TOOL':
      return { ...state, activeTool: action.tool, activeEmoji: action.tool === 'stamp' ? state.activeEmoji : null }
    case 'SET_COLOR':
      return { ...state, activeColor: action.color, activeTool: 'brush' }
    case 'SET_BRUSH_SIZE':
      return { ...state, brushSize: action.size }
    case 'SET_EMOJI':
      return { ...state, activeEmoji: action.emoji, activeTool: 'stamp' }
    case 'START_DRAWING':
      return { ...state, isDrawing: true, currentStrokePoints: [] }
    case 'ADD_POINT':
      return { ...state, currentStrokePoints: [...state.currentStrokePoints, action.point] }
    case 'END_DRAWING':
      return { ...state, isDrawing: false, currentStrokePoints: [] }
    default:
      return state
  }
}

export function useDrawing() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const snapshotRef = useRef<ImageData | null>(null)
  const rainbowHueRef = useRef<number>(0)

  const getCtx = useCallback(() => {
    const canvas = canvasRef.current
    return canvas ? canvas.getContext('2d') : null
  }, [])

  const startStroke = useCallback((point: Point) => {
    const ctx = getCtx()
    const canvas = canvasRef.current
    if (!ctx || !canvas) return

    snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    dispatch({ type: 'START_DRAWING' })
    dispatch({ type: 'ADD_POINT', point })
  }, [getCtx])

  const continueStroke = useCallback((point: Point) => {
    const ctx = getCtx()
    const canvas = canvasRef.current
    if (!ctx || !canvas || !state.isDrawing) return

    if (state.activeTool === 'rainbow') {
      const lastPoint = state.currentStrokePoints[state.currentStrokePoints.length - 1]
      if (lastPoint) {
        const color = `hsl(${rainbowHueRef.current}, 100%, 50%)`
        drawSegment(ctx, lastPoint, point, color, state.brushSize)
        rainbowHueRef.current = (rainbowHueRef.current + 4) % 360
      }
      dispatch({ type: 'ADD_POINT', point })
      return
    }

    dispatch({ type: 'ADD_POINT', point })

    if (snapshotRef.current) {
      ctx.putImageData(snapshotRef.current, 0, 0)
    }

    const newPoints = [...state.currentStrokePoints, point]

    if (state.activeTool === 'eraser') {
      drawSmoothStroke(ctx, newPoints, '#FFFFFF', state.brushSize * ERASER_SIZE_MULTIPLIER)
    } else {
      drawSmoothStroke(ctx, newPoints, state.activeColor, state.brushSize)
    }
  }, [getCtx, state])

  const endStroke = useCallback(() => {
    const ctx = getCtx()
    const canvas = canvasRef.current
    if (!ctx || !canvas || !state.isDrawing) return

    if (state.activeTool === 'rainbow') {
      snapshotRef.current = null
      dispatch({ type: 'END_DRAWING' })
      return
    }

    if (snapshotRef.current) {
      ctx.putImageData(snapshotRef.current, 0, 0)
    }

    if (state.activeTool === 'eraser') {
      drawSmoothStroke(ctx, state.currentStrokePoints, '#FFFFFF', state.brushSize * ERASER_SIZE_MULTIPLIER)
    } else {
      drawSmoothStroke(ctx, state.currentStrokePoints, state.activeColor, state.brushSize)
    }

    snapshotRef.current = null
    dispatch({ type: 'END_DRAWING' })
  }, [getCtx, state])

  const placeStamp = useCallback((x: number, y: number) => {
    const ctx = getCtx()
    if (!ctx || !state.activeEmoji) return

    const stampSize = state.brushSize * 3 + 24
    placeEmoji(ctx, state.activeEmoji, x, y, stampSize)
    dispatch({ type: 'SET_TOOL', tool: 'brush' })
  }, [getCtx, state.activeEmoji, state.brushSize])

  const clearCanvas = useCallback(() => {
    const ctx = getCtx()
    const canvas = canvasRef.current
    if (!ctx || !canvas) return

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [getCtx])

  const downloadPNG = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    exportAsPNG(canvas)
  }, [])

  return {
    state,
    canvasRef,
    dispatch,
    startStroke,
    continueStroke,
    endStroke,
    placeStamp,
    clearCanvas,
    downloadPNG,
  }
}
