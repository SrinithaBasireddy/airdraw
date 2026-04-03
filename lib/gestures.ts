import { Gesture, GestureState } from './types'

export function getDistance(
  p1: { x: number; y: number },
  p2: { x: number; y: number }
): number {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2))
}

export function getHandScale(landmarks: any[]): number {
  return getDistance(landmarks[0], landmarks[9])
}

export function isFingerExtended(landmarks: any[], tipIdx: number, baseIdx: number, scale: number): boolean {
  return getDistance(landmarks[tipIdx], landmarks[baseIdx]) > scale * 0.55
}

export function checkHandClosed(landmarks: any[], scale: number): boolean {
  const tips = [8, 12, 16, 20], bases = [5, 9, 13, 17]
  let curledCount = 0
  for (let i = 0; i < 4; i++) {
    if (getDistance(landmarks[tips[i]], landmarks[bases[i]]) < scale * 0.65) curledCount++
  }
  return curledCount >= 3
}

export function checkHandOpen(landmarks: any[], scale: number): boolean {
  const tips = [8, 12, 16, 20], bases = [5, 9, 13, 17]
  let openCount = 0
  for (let i = 0; i < 4; i++) {
    if (isFingerExtended(landmarks, tips[i], bases[i], scale)) openCount++
  }
  return openCount >= 3
}

export function checkIndexPointing(landmarks: any[], scale: number): boolean {
  const isIndexOut = isFingerExtended(landmarks, 8, 5, scale)
  const isMiddleIn = getDistance(landmarks[12], landmarks[9]) < scale * 0.65
  const isRingIn   = getDistance(landmarks[16], landmarks[13]) < scale * 0.65
  const isPinkyIn  = getDistance(landmarks[20], landmarks[17]) < scale * 0.65
  return isIndexOut && isMiddleIn && isRingIn && isPinkyIn
}

export function checkPeaceSign(landmarks: any[], scale: number): boolean {
  const isIndexOut  = isFingerExtended(landmarks, 8, 5, scale)
  const isMiddleOut = isFingerExtended(landmarks, 12, 9, scale)
  const isRingIn    = getDistance(landmarks[16], landmarks[13]) < scale * 0.65
  const isPinkyIn   = getDistance(landmarks[20], landmarks[17]) < scale * 0.65
  return isIndexOut && isMiddleOut && isRingIn && isPinkyIn
}

/**
 * Full gesture detection
 */
export function detectGesture(
  landmarks: any[],
  mirror: boolean = true
): GestureState {
  const indexTip = landmarks[8], thumbTip = landmarks[4]
  const mirrorX = (x: number) => (mirror ? 1 - x : x)
  const handScale = getHandScale(landmarks)

  const isFist     = checkHandClosed(landmarks, handScale)
  const isOpenPalm = checkHandOpen(landmarks, handScale)
  const isPointing = checkIndexPointing(landmarks, handScale)
  const isPeace    = checkPeaceSign(landmarks, handScale)
  const pinchDist  = getDistance(indexTip, thumbTip)
  const isPinch    = pinchDist < handScale * 0.35

  const palmCenter = {
    x: mirrorX((landmarks[0].x + landmarks[9].x) / 2),
    y: (landmarks[0].y + landmarks[9].y) / 2,
  }

  let gesture: Gesture = 'idle'
  let confidence = 0.8

  if (isOpenPalm) { gesture = 'erase', confidence = 0.9 }
  else if (isPinch) { gesture = 'move', confidence = Math.max(0, 1 - pinchDist / 0.035) }
  else if (isPointing) { gesture = 'draw', confidence = 0.95 }
  else if (isPeace) { gesture = 'hover', confidence = 0.95 }
  else if (isFist) { gesture = 'idle', confidence = 0.9 }
  else { gesture = 'idle', confidence = 0.6 }

  return {
    gesture, confidence,
    indexTip: { x: mirrorX(indexTip.x), y: indexTip.y },
    thumbTip: { x: mirrorX(thumbTip.x), y: thumbTip.y },
    palmCenter,
    landmarks: landmarks.map((lm: any) => ({ ...lm, x: mirrorX(lm.x) }))
  }
}

export class GestureDebouncer {
  private history: Gesture[] = []
  constructor(private windowSize: number = 8) {}

  push(gesture: Gesture): Gesture {
    this.history.push(gesture)
    if (this.history.length > this.windowSize) this.history.shift()
    const counts = new Map<Gesture, number>()
    for (const g of this.history) counts.set(g, (counts.get(g) || 0) + 1)
    let max = 0, dominant: Gesture = gesture
    counts.forEach((count, g) => { if (count > max) { max = count; dominant = g } })
    return dominant
  }
  reset() { this.history = [] }
}
