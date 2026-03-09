import { getStroke } from 'perfect-freehand'

export type Point = [number, number, number]

export function getPointerPosition(
  e: PointerEvent | React.PointerEvent<HTMLCanvasElement>,
  canvas: HTMLCanvasElement
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  }
}

export function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string,
  size: number
) {
  if (points.length < 2) return

  const strokePoints = getStroke(points, {
    size,
    thinning: 0.5,
    smoothing: 0.5,
    streamline: 0.5,
  })

  if (strokePoints.length < 2) return

  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()

  const [first, ...rest] = strokePoints
  ctx.moveTo(first[0], first[1])
  for (const [x, y] of rest) {
    ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function drawSegment(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  size: number
) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = size
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(from[0], from[1])
  ctx.lineTo(to[0], to[1])
  ctx.stroke()
  ctx.restore()
}

export function placeEmoji(
  ctx: CanvasRenderingContext2D,
  emoji: string,
  x: number,
  y: number,
  size: number
) {
  ctx.save()
  ctx.font = `${size}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(emoji, x, y)
  ctx.restore()
}

export function exportAsPNG(canvas: HTMLCanvasElement, filename = 'my-drawing.png') {
  const dataURL = canvas.toDataURL('image/png')
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)

  if (isIOS) {
    const newTab = window.open()
    if (newTab) {
      newTab.document.write(`
        <html><body style="margin:0;background:#f0f0f0;text-align:center;font-family:sans-serif;padding:20px">
          <p style="font-size:18px;color:#555">Press and hold the image, then tap <strong>Save to Photos</strong></p>
          <img src="${dataURL}" style="max-width:100%;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.2)" />
        </body></html>
      `)
    }
  } else {
    const link = document.createElement('a')
    link.download = filename
    link.href = dataURL
    link.click()
  }
}
