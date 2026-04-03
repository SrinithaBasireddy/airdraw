import { Point, Stroke, DrawTool, TextBlock } from './types'

/**
 * Apply Catmull-Rom spline to smooth a series of points
 */
export function catmullRomPoints(points: Point[], tension = 0.5): Point[] {
  if (points.length < 3) return points
  const smoothed: Point[] = []

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]

    for (let t = 0; t <= 1; t += 0.2) {
      const t2 = t * t
      const t3 = t2 * t

      const x =
        0.5 *
        ((2 * p1.x) +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3)

      const y =
        0.5 *
        ((2 * p1.y) +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)

      smoothed.push({ x, y, timestamp: p1.timestamp })
    }
  }
  smoothed.push(points[points.length - 1])
  return smoothed
}

/**
 * Render a single stroke with RICH NEON GLOW
 */
export function renderStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  smooth = true
): void {
  if (stroke.points.length < 2) return

  const points = smooth ? catmullRomPoints(stroke.points) : stroke.points

  ctx.globalAlpha = stroke.opacity
  ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over'
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  
  if (stroke.tool !== 'eraser') {
    // ── Ultra Neon Rendering Pipeline ──
    const drawPass = (width: number, opacity: number, color: string, blur: number = 0) => {
      ctx.beginPath()
      ctx.lineWidth = width
      ctx.globalAlpha = opacity
      ctx.strokeStyle = color
      if (blur > 0) {
        ctx.shadowBlur = blur
        ctx.shadowColor = stroke.color
      } else {
        ctx.shadowBlur = 0
      }
      ctx.moveTo(points[0].x, points[0].y)
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y)
      }
      ctx.stroke()
    }

    const base = stroke.size
    // 1. Soft Outer Atmosphere
    drawPass(base * 3.5, 0.08, stroke.color, 25)
    // 2. Focused Neon Core
    drawPass(base * 1.8, 0.25, stroke.color, 12)
    // 3. Bright Center Line
    drawPass(base * 0.9, 0.9, stroke.color)
    // 4. Pure White Highlight (Skin Layer)
    drawPass(base * 0.35, 0.8, '#ffffff')
    
    ctx.shadowBlur = 0; ctx.globalAlpha = 1
  } else {
    ctx.strokeStyle = '#000'; ctx.lineWidth = stroke.size * 2
    ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/**
 * Draw a smooth segment using quadratic Bézier curves
 */
export function drawSmoothSegment(
  ctx: CanvasRenderingContext2D,
  pPrev: Point,
  pCurr: Point,
  pNext: Point,
  color: string,
  size: number,
  opacity: number,
  tool: DrawTool = 'brush'
): void {
  ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'

  const mid1 = { x: (pPrev.x + pCurr.x) / 2, y: (pPrev.y + pCurr.y) / 2 }
  const mid2 = { x: (pCurr.x + pNext.x) / 2, y: (pCurr.y + pNext.y) / 2 }

  if (tool === 'eraser') {
    ctx.globalAlpha = 1; ctx.lineWidth = size * 3; ctx.strokeStyle = '#000'
    ctx.beginPath(); ctx.moveTo(mid1.x, mid1.y); ctx.quadraticCurveTo(pCurr.x, pCurr.y, mid2.x, mid2.y); ctx.stroke()
  } else {
    const drawPass = (w: number, a: number, c: string, b: number = 0) => {
      ctx.beginPath(); ctx.lineWidth = w; ctx.globalAlpha = a; ctx.strokeStyle = c
      if (b > 0) { ctx.shadowBlur = b; ctx.shadowColor = color } else { ctx.shadowBlur = 0 }
      ctx.moveTo(mid1.x, mid1.y); ctx.quadraticCurveTo(pCurr.x, pCurr.y, mid2.x, mid2.y); ctx.stroke()
    }

    const base = size
    drawPass(base * 3.0, 0.1, color, 20)
    drawPass(base * 1.5, 0.3, color, 8)
    drawPass(base * 0.85, 0.9, color)
    drawPass(base * 0.3, 0.8, '#ffffff')
  }
  ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
}

/**
 * Draw a single stroke segment with REAL-TIME GLOW
 */
export function drawStrokeSegment(
  ctx: CanvasRenderingContext2D,
  p1: Point,
  p2: Point,
  color: string,
  size: number,
  opacity: number,
  tool: DrawTool = 'brush'
): void {
  ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'

  if (tool === 'eraser') {
    ctx.globalAlpha = 1; ctx.lineWidth = size * 3; ctx.strokeStyle = '#000'
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke()
  } else {
    const drawPass = (w: number, a: number, c: string, b: number = 0) => {
      ctx.beginPath(); ctx.lineWidth = w; ctx.globalAlpha = a; ctx.strokeStyle = c
      if (b > 0) { ctx.shadowBlur = b; ctx.shadowColor = color } else { ctx.shadowBlur = 0 }
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke()
    }

    const base = size
    // Multi-pass real-time glow
    drawPass(base * 3.0, 0.1, color, 20)  // Far glow
    drawPass(base * 1.5, 0.3, color, 8)   // Near glow
    drawPass(base * 0.85, 0.9, color)     // Solid core
    drawPass(base * 0.3, 0.8, '#ffffff')  // White "Skin" Highlight
  }
  ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
}

/**
 * Re-render all strokes
 */
export function redrawAllStrokes(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  strokes: Stroke[],
  textBlocks: TextBlock[] = [],
  smooth = true
): void {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  for (const stroke of strokes) renderStroke(ctx, stroke, smooth)
  for (const block of textBlocks) drawTextBlock(ctx, block)
}

/**
 * 📝 Render a stylized TextBlock with Premium Glow
 */
export function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  textBlock: TextBlock,
): void {
  const { text, x, y, color, size, opacity } = textBlock
  
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.font = `bold ${size * 2.5}px "Inter", "Roobert", system-ui, -apple-system, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Outer Glow
  ctx.shadowBlur = 20
  ctx.shadowColor = color
  ctx.fillStyle = color
  ctx.fillText(text, x, y)

  // Inner Core (White)
  ctx.shadowBlur = 5
  ctx.shadowColor = '#fff'
  ctx.fillStyle = '#fff'
  ctx.fillText(text, x, y)
  
  ctx.restore()
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/**
 * ✨ Simple Spark Particle System
 */
export type Particle = {
  x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: string
}

export function createParticles(x: number, y: number, color: string, count = 4): Particle[] {
  return Array.from({ length: count }, () => ({
    x, y,
    vx: (Math.random() - 0.5) * 4,
    vy: (Math.random() - 0.5) * 4,
    life: 1, maxLife: 1,
    size: Math.random() * 4 + 1,
    color,
  }))
}

export function updateParticles(particles: Particle[]): Particle[] {
  return particles
    .map((p) => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, vy: p.vy + 0.05, life: p.life - 0.04 }))
    .filter((p) => p.life > 0)
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    ctx.globalAlpha = p.life / p.maxLife
    ctx.fillStyle = p.color
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.life/p.maxLife), 0, Math.PI * 2); ctx.fill()
  }
  ctx.globalAlpha = 1
}

/**
 * Hand Skeleton Drawer
 */
export function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: { x: number; y: number; z: number }[],
  scaleData: { scaledW: number; scaledH: number; offsetX: number; offsetY: number },
  brushColor: string,
  mirror: boolean = true
): void {
  if (!landmarks?.length) return
  const toCanvas = (lm: { x: number; y: number }) => {
    const flippedX = mirror ? (1 - lm.x) : lm.x
    return { x: scaleData.offsetX + (flippedX * scaleData.scaledW), y: scaleData.offsetY + (lm.y * scaleData.scaledH) }
  }
  const CONNECTIONS: [number, number][] = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]]
  for (const [a, b] of CONNECTIONS) {
    const p1 = toCanvas(landmarks[a]), p2 = toCanvas(landmarks[b])
    ctx.beginPath(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke()
  }
  for (let i = 0; i < landmarks.length; i++) {
    const { x, y } = toCanvas(landmarks[i])
    const isTip = [4,8,12,16,20].includes(i)
    ctx.fillStyle = isTip ? brushColor : 'rgba(255,255,255,0.6)'
    ctx.beginPath(); ctx.arc(x, y, isTip ? 5 : 3, 0, Math.PI * 2); ctx.fill()
  }
}
