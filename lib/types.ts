export type Point = {
  x: number
  y: number
  pressure?: number
  timestamp: number
}

export type Stroke = {
  id: string
  points: Point[]
  color: string
  size: number
  opacity: number
  tool: DrawTool
  timestamp: number
}

export type TextBlock = {
  id: string
  text: string
  x: number
  y: number
  color: string
  size: number
  opacity: number
  timestamp: number
}

export type DrawTool = 'brush' | 'eraser' | 'line' | 'arrow'

export type Gesture = 'idle' | 'draw' | 'hover' | 'erase' | 'move' | 'unknown'

export type GestureState = {
  gesture: Gesture
  confidence: number
  indexTip: { x: number; y: number }
  thumbTip: { x: number; y: number }
  palmCenter: { x: number; y: number }
  landmarks: any[]
}

export type CanvasSettings = {
  brushColor: string
  brushSize: number
  opacity: number
  smoothing: boolean
  showSkeleton: boolean
  mirror: boolean
  particleTrails: boolean
  zoomScale: number
  autoToolSwitch: boolean
  smoothingFactor: number
  scribbleMode: boolean
}

export type AppStatus = {
  fps: number
  handDetected: boolean
  cameraActive: boolean
}
