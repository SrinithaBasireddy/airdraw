/**
 * 🖋️ Handwriting Recognition Service
 * Uses a server-side proxy to bypass CORS
 */

export interface RecognitionRequest {
  ink: number[][][] // [[x1, x2...], [y1, y2...], [t1, t2...]]
  width: number
  height: number
  language?: string
}

export async function recognizeHandwriting(request: RecognitionRequest): Promise<string[]> {
  try {
    const response = await fetch('/api/recognize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) throw new Error('Recognition proxy failed')

    const data = await response.json()
    return data.candidates || []
  } catch (error) {
    console.error('Handwriting Recognition Error:', error)
    return []
  }
}

/**
 * Helper to transform the Points array into Google API format
 */
export function transformStrokesToInk(strokes: { points: { x: number, y: number, timestamp: number }[] }[]): number[][][] {
  return strokes.map((stroke) => {
    const x: number[] = []
    const y: number[] = []
    const t: number[] = []
    stroke.points.forEach((p) => {
      x.push(Math.round(p.x))
      y.push(Math.round(p.y))
      t.push(p.timestamp - stroke.points[0].timestamp) // Relative timestamp
    })
    return [x, y, t]
  })
}
