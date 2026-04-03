'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { Gesture, Stroke, CanvasSettings, TextBlock } from '@/lib/types'
import { detectGesture, GestureDebouncer } from '@/lib/gestures'
import { recognizeHandwriting, transformStrokesToInk } from '@/lib/ocr'
import { recognizeHandwritingVision } from '@/lib/ocr-vision'
import {
  renderStroke,
  redrawAllStrokes,
  generateId,
  createParticles,
  updateParticles,
  drawParticles,
  drawHandSkeleton,
  drawStrokeSegment,
  drawSmoothSegment,
  Particle,
} from '@/lib/drawing'

import Toolbar from './components/Toolbar'
import GestureHUD from './components/GestureHUD'
import StatusBar from './components/StatusBar'
import InstructionsModal from './components/InstructionsModal'
import MeaningSidebar, { Definition } from './components/MeaningSidebar'

// ─── Constants ─────────────────────────────────────────
const MIN_DRAW_DISTANCE = 1
const ERASE_RADIUS = 35

// ─── Main Component ─────────────────────────────────────
export default function AirDraw(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particleCanvasRef = useRef<HTMLCanvasElement>(null)
  const skeletonCanvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const animFrameRef = useRef<number>(0)
  const particlesRef = useRef<Particle[]>([])
  const handleResultsRef = useRef<any>(null)
  const isInitializingRef = useRef(false)
  const cameraRef = useRef<any>(null)
  const handsRef = useRef<any>(null)

  const strokesRef         = useRef<Stroke[]>([])
  const textBlocksRef      = useRef<TextBlock[]>([])
  const redoStackRef       = useRef<Stroke[]>([])
  const currentStrokeRef   = useRef<Stroke | null>(null)
  const scribbleStrokesRef = useRef<Stroke[]>([])
  const scribbleTimerRef   = useRef<NodeJS.Timeout | null>(null)

  const settingsRef = useRef<CanvasSettings>({
    brushColor: '#00f5ff', brushSize: 14, opacity: 0.9, smoothing: true,
    showSkeleton: true, mirror: true, particleTrails: true, zoomScale: 1.0, autoToolSwitch: true,
    smoothingFactor: 0.65, scribbleMode: false,
  })

  const debouncerRef = useRef(new GestureDebouncer(8))
  const lastDrawPosRef = useRef<{ x: number; y: number } | null>(null)
  const panOffsetRef = useRef({ x: 0, y: 0 })
  const gestureRef = useRef<Gesture>('idle')
  const fpsRef = useRef({ frames: 0, last: Date.now(), fps: 0 })
  const smoothedCursorRef = useRef<{ x: number; y: number } | null>(null)
  const drawLockRef = useRef(0)
  const postDrawCooldownRef = useRef(0)
  const scaleDataRef = useRef({ scaledW: 1920, scaledH: 1080, offsetX: 0, offsetY: 0 })
  const airCursorRef = useRef<HTMLDivElement>(null)

  const [settings, setSettings] = useState<CanvasSettings>({ ...settingsRef.current })
  const [gesture, setGesture] = useState<Gesture>('idle')
  const [isDrawing, setIsDrawing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showInstructions, setShowInstructions] = useState(false)
  const [canUndo, setCanUndo] = useState(false)
  const [tool, setTool]             = useState<'brush' | 'eraser'>('brush')
  const [confidence, setConfidence] = useState(0)
  const [isRecognizing, setIsRecognizing] = useState(false)
  const [meaningData, setMeaningData]     = useState<Definition | null>(null)
  const [isSearchingMeaning, setIsSearchingMeaning] = useState(false)
  const [showMeaning, setShowMeaning]     = useState(false)
  const [visualUrl, setVisualUrl]         = useState<string | null>(null)
  const [isLoadingVisual, setIsLoadingVisual] = useState(false)
  const [ocrStatus, setOcrStatus]         = useState<string | null>(null)
  const [mathResult, setMathResult]       = useState<string | null>(null)

  // ── Show guide check ──────────────────────────────────
  useEffect(() => {
    if (!localStorage.getItem('air-draw-seen-guide')) {
      setShowInstructions(true)
      localStorage.setItem('air-draw-seen-guide', 'true')
    }
  }, [])

  const updateSettings = (patch: Partial<CanvasSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      settingsRef.current = next
      return next
    })
  }

  // ── Frame Loop ────────────────────────────────────────
  useEffect(() => {
    const frame = () => {
      const pCanvas = particleCanvasRef.current
      if (pCanvas) {
        const ctx = pCanvas.getContext('2d')
        if (ctx) {
          ctx.clearRect(0, 0, pCanvas.width, pCanvas.height)
          if (particlesRef.current.length > 0) {
            particlesRef.current = updateParticles(particlesRef.current)
            drawParticles(ctx, particlesRef.current)
          }
        }
      }
      animFrameRef.current = requestAnimationFrame(frame)
    }
    animFrameRef.current = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [])

  // ── Drawing Actions ──────────────────────────────────
  const addPoint = useCallback((x: number, y: number) => {
    if (!currentStrokeRef.current) return
    const pts = currentStrokeRef.current.points
    const last = pts.at(-1)
    if (last && Math.hypot(x - last.x, y - last.y) < MIN_DRAW_DISTANCE) return
    
    const now = Date.now()
    const newPoint = { x, y, timestamp: now }
    pts.push(newPoint)
    
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx) {
      const s = settingsRef.current
      const t = tool === 'eraser' ? 'eraser' : 'brush'
      
      if (pts.length === 2) {
        // First segment: draw from start to midpoint
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2, timestamp: pts[1].timestamp }
        drawStrokeSegment(ctx, pts[0], mid, s.brushColor, s.brushSize, s.opacity, t)
      } else if (pts.length >= 3) {
        // Smooth interior segments
        drawSmoothSegment(ctx, pts.at(-3)!, pts.at(-2)!, pts.at(-1)!, s.brushColor, s.brushSize, s.opacity, t)
      }
    }

    if (settingsRef.current.particleTrails && now % 3 === 0) {
      particlesRef.current.push(...createParticles(x, y, settingsRef.current.brushColor))
    }
  }, [tool])

  const erase = useCallback((x: number, y: number) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const prev = lastDrawPosRef.current || { x, y }
    drawStrokeSegment(ctx, { ...prev, timestamp: Date.now() }, { x, y, timestamp: Date.now() }, '#000', ERASE_RADIUS, 1, 'eraser')
    lastDrawPosRef.current = { x, y }
  }, [])

  const undo = useCallback(() => {
    if (strokesRef.current.length === 0) return
    redoStackRef.current.push(strokesRef.current.pop()!)
    setCanUndo(strokesRef.current.length > 0)
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx && canvasRef.current) redrawAllStrokes(ctx, canvasRef.current, strokesRef.current, textBlocksRef.current)
  }, [])

  const redo = useCallback(() => {
    if (redoStackRef.current.length === 0) return
    const s = redoStackRef.current.pop()!
    strokesRef.current.push(s)
    setCanUndo(true)
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx && canvasRef.current) redrawAllStrokes(ctx, canvasRef.current, strokesRef.current, textBlocksRef.current)
  }, [])

  const clearCanvas = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (ctx && canvasRef.current) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    strokesRef.current = []; textBlocksRef.current = []; redoStackRef.current = []; setCanUndo(false); setIsDrawing(false)
  }, [])

  const saveCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `canvas-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [])

  // 📝 Scribble Logic
  const processScribble = useCallback(async () => {
    if (scribbleStrokesRef.current.length === 0) return
    setIsRecognizing(true)
    setOcrStatus('AI: Analyzing Ink...')

    const strokes = scribbleStrokesRef.current
    
    // 1. Calculate Bounding Box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    strokes.forEach(s => s.points.forEach(p => {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y)
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y)
    }))

    const padding = 60
    const scale = 2 // 🚀 Double scale for high-res AI "Vision"
    const w = ((maxX - minX) + padding * 2) * scale
    const h = ((maxY - minY) + padding * 2) * scale

    // 🔬 Noise Filter: If the drawing is too small, ignore it
    if (w < 40 || h < 40) {
      scribbleStrokesRef.current = []
      setIsRecognizing(false)
      setOcrStatus(null)
      return
    }

    // 2. Create OCR-friendly Image (High Contrast + Smoothing)
    const ocrCanvas = document.createElement('canvas')
    ocrCanvas.width = w; ocrCanvas.height = h
    const ocrCtx = ocrCanvas.getContext('2d')
    if (!ocrCtx) return

    // 🔬 Digital Ink Dilation: Thicker and smoother for AI "Vision"
    ocrCtx.fillStyle = 'white'
    ocrCtx.fillRect(0, 0, w, h)
    ocrCtx.filter = 'blur(0.8px)' // 🧪 AI Hack: Slight blur makes digital strokes look "ink-like"
    ocrCtx.lineCap = 'round'; ocrCtx.lineJoin = 'round'
    ocrCtx.scale(scale, scale)

    strokes.forEach(s => {
      if (s.points.length < 2) return
      ocrCtx.beginPath()
      ocrCtx.strokeStyle = 'black'
      ocrCtx.lineWidth = Math.max(16, s.size * 2.5) // 🎨 ULTRA SOLID STROKES: 16px min
      ocrCtx.moveTo(s.points[0].x - minX + padding, s.points[0].y - minY + padding)
      for (let i = 1; i < s.points.length; i++) {
        ocrCtx.lineTo(s.points[i].x - minX + padding, s.points[i].y - minY + padding)
      }
      ocrCtx.stroke()
    })

    // 3. Vision Recognition (Retina Mode)
    const best = await recognizeHandwritingVision(ocrCanvas)

    if (best && best.length > 0) {
      setOcrStatus(null)

      const centerX = (minX + maxX) / 2
      const centerY = (minY + maxY) / 2

      const newBlock: TextBlock = {
        id: generateId(),
        text: best,
        x: centerX,
        y: centerY,
        color: settingsRef.current.brushColor,
        size: settingsRef.current.brushSize,
        opacity: 1,
        timestamp: Date.now()
      }

      textBlocksRef.current.push(newBlock)
      
      // ✨ Premium Sparkle Effect
      for (let i = 0; i < 20; i++) {
        const rx = minX + Math.random() * (maxX - minX)
        const ry = minY + Math.random() * (maxY - minY)
        particlesRef.current.push(...createParticles(rx, ry, settingsRef.current.brushColor, 2))
      }

      // Remove the scribble strokes from visual canvas
      const idsToRemove = new Set(scribbleStrokesRef.current.map(s => s.id))
      strokesRef.current = strokesRef.current.filter(s => !idsToRemove.has(s.id))
      
      const ctx = canvasRef.current?.getContext('2d')
      if (ctx && canvasRef.current) redrawAllStrokes(ctx, canvasRef.current, strokesRef.current, textBlocksRef.current)
      
      // 📖 NEW: Fetch Meaning
      setIsSearchingMeaning(true)
      setShowMeaning(true)
      setIsLoadingVisual(true)
      
      const randomId = Math.floor(Math.random() * 1000)
      setVisualUrl(`https://loremflickr.com/800/600/${encodeURIComponent(best)},aesthetic,minimal?lock=${randomId}`)
      setTimeout(() => setIsLoadingVisual(false), 1200)

      // 🧮 Smart Math Solver
      const cleanExpr = best.replace(/\s/g, '').replace(/[xX]/g, '*').replace('=', '')
      if (/^[\d+\-*/().]+$/.test(cleanExpr) && /[+\-*/]/.test(cleanExpr)) {
        try {
          const result = new Function(`return (${cleanExpr})`)()
          if (!isNaN(result) && isFinite(result)) {
            setMathResult(`= ${result}`)
          } else setMathResult(null)
        } catch (e) {
          setMathResult(null)
        }
      } else {
        setMathResult(null)
      }

      try {
        const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(best)}`)
        if (res.ok) {
          const data = await res.json()
          setMeaningData(data[0])
        } else {
          setMeaningData(null)
        }
      } catch (e) {
        setMeaningData(null)
      } finally {
        setIsSearchingMeaning(false)
      }
    } else {
      setOcrStatus('AI: Try drawing more clearly')
      setTimeout(() => setOcrStatus(null), 3000)
    }

    scribbleStrokesRef.current = []
    setIsRecognizing(false)
  }, [])

  // ── Resize handlers ──────────────────────────────────
  useEffect(() => {
    const resize = () => {
      const [w, h] = [window.innerWidth, window.innerHeight]
      if (canvasRef.current) { canvasRef.current.width = w; canvasRef.current.height = h }
      if (particleCanvasRef.current) { particleCanvasRef.current.width = w; particleCanvasRef.current.height = h }
      if (skeletonCanvasRef.current) { skeletonCanvasRef.current.width = w; skeletonCanvasRef.current.height = h }
      const ctx = canvasRef.current?.getContext('2d')
      if (ctx && canvasRef.current) redrawAllStrokes(ctx, canvasRef.current, strokesRef.current, textBlocksRef.current)
    }
    resize(); window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // ── Results Handler ──────────────────────────────────
  handleResultsRef.current = (results: any) => {
    const fpsTracker = fpsRef.current; fpsTracker.frames++; const nowTime = Date.now()
    if (nowTime - fpsTracker.last >= 1000) { fpsTracker.fps = fpsTracker.frames; fpsTracker.frames = 0; fpsTracker.last = nowTime }

    if (!results.multiHandLandmarks?.length) {
      debouncerRef.current.reset(); gestureRef.current = 'idle'; setGesture('idle'); setIsDrawing(false)
      const skCtx = skeletonCanvasRef.current?.getContext('2d')
      if (skCtx && skeletonCanvasRef.current) skCtx.clearRect(0, 0, skeletonCanvasRef.current.width, skeletonCanvasRef.current.height)
      return
    }

    const lm = results.multiHandLandmarks[0]
    const gs = detectGesture(lm, settingsRef.current.mirror)
    let smoothed = debouncerRef.current.push(gs.gesture)

    if (results.multiHandedness?.[0]) setConfidence(results.multiHandedness[0].score)

    if (gestureRef.current === 'draw' && smoothed !== 'draw' && ++drawLockRef.current < 12) smoothed = 'draw'
    else drawLockRef.current = 0

    if (smoothed !== gestureRef.current) {
      const prev = gestureRef.current; gestureRef.current = smoothed; setGesture(smoothed)
      if (settingsRef.current.autoToolSwitch) setTool(smoothed === 'erase' ? 'eraser' : 'brush')
      if (prev === 'draw' && smoothed !== 'draw') {
        if (currentStrokeRef.current?.points.length! > 1) { 
          const s = currentStrokeRef.current!
          strokesRef.current.push(s)
          if (settingsRef.current.scribbleMode) {
            scribbleStrokesRef.current.push(s)
            if (scribbleTimerRef.current) clearTimeout(scribbleTimerRef.current)
            scribbleTimerRef.current = setTimeout(processScribble, 2500) // 🧘‍♂️ PATIENCE: 2.5s
          }
          setCanUndo(true) 
        }
        currentStrokeRef.current = null; lastDrawPosRef.current = null; setIsDrawing(false); postDrawCooldownRef.current = 15
      }
    }
    if (postDrawCooldownRef.current > 0) postDrawCooldownRef.current--

    const [canvas, video] = [canvasRef.current, videoRef.current]
    if (!canvas || !video) return

    const [vW, vH] = [video.videoWidth || 1920, video.videoHeight || 1080]
    const scale = Math.max(canvas.width / vW, canvas.height / vH)
    const [sW, sH] = [vW * scale, vH * scale]
    const [oX, oY] = [(canvas.width - sW) / 2, (canvas.height - sH) / 2]
    scaleDataRef.current = { scaledW: sW, scaledH: sH, offsetX: oX, offsetY: oY }

    const [mX, mY] = [oX + (gs.indexTip.x * sW), oY + (gs.indexTip.y * sH)]
    const z = settingsRef.current.zoomScale
    const [rX, rY] = [(mX - panOffsetRef.current.x) / z, (mY - panOffsetRef.current.y) / z]

    const sf = settingsRef.current.smoothingFactor
    if (!smoothedCursorRef.current) smoothedCursorRef.current = { x: rX, y: rY }
    else { 
      smoothedCursorRef.current.x = smoothedCursorRef.current.x * sf + rX * (1 - sf)
      smoothedCursorRef.current.y = smoothedCursorRef.current.y * sf + rY * (1 - sf)
    }

    const [ix, iy] = [smoothedCursorRef.current.x, smoothedCursorRef.current.y]
    if (airCursorRef.current) {
      airCursorRef.current.style.left = `${(ix * z) + panOffsetRef.current.x}px`
      airCursorRef.current.style.top = `${(iy * z) + panOffsetRef.current.y}px`
    }

    const skCtx = skeletonCanvasRef.current?.getContext('2d')
    if (skCtx && skeletonCanvasRef.current && settingsRef.current.showSkeleton) {
      skCtx.clearRect(0, 0, skeletonCanvasRef.current.width, skeletonCanvasRef.current.height)
      drawHandSkeleton(skCtx, lm, scaleDataRef.current, settingsRef.current.brushColor, settingsRef.current.mirror)
    }

    if (smoothed === 'draw' && postDrawCooldownRef.current === 0) {
      if (!currentStrokeRef.current) {
        currentStrokeRef.current = { id: generateId(), points: [{ x: ix, y: iy, timestamp: Date.now() }], color: settingsRef.current.brushColor, size: settingsRef.current.brushSize, opacity: settingsRef.current.opacity, tool: 'brush', timestamp: Date.now() }
        setIsDrawing(true)
      } else addPoint(ix, iy)
      lastDrawPosRef.current = { x: ix, y: iy }
    } else if (smoothed === 'erase' && postDrawCooldownRef.current === 0) {
      erase(ix, iy)
    }
  }

  // ── Camera Init ───────────────────────────────────────
  useEffect(() => {
    let active = true
    const init = async () => {
      if (isInitializingRef.current) return; isInitializingRef.current = true
      try {
        const HandsM = await import('@mediapipe/hands'); const CameraM = await import('@mediapipe/camera_utils')
        handsRef.current = new HandsM.Hands({ locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` })
        handsRef.current.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 })
        handsRef.current.onResults((r: any) => active && handleResultsRef.current?.(r))
        if (videoRef.current) {
          cameraRef.current = new CameraM.Camera(videoRef.current, { onFrame: async () => handsRef.current?.send({ image: videoRef.current! }), width: 1280, height: 720 })
          await cameraRef.current.start()
        }
        if (active) { setIsLoading(false); setError(null) }
      } catch (err: any) {
        if (active) { setError('Camera failed. Check permissions.'); setIsLoading(false) }
      } finally { isInitializingRef.current = false }
    }
    init(); return () => { active = false; cameraRef.current?.stop() }
  }, [])

  return (
    <div id="air-draw-root" className="relative w-screen h-screen overflow-hidden bg-black cursor-none">
      <AnimatePresence>
        {isLoading && (
          <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black">
            <h1 className="holographic-text text-4xl mb-4">AIR DRAW</h1>
            <p className="text-white/20 text-xs tracking-widest uppercase">Connecting to Interface...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas ref={canvasRef} className="absolute inset-0 z-10" />
      <canvas ref={particleCanvasRef} className="absolute inset-0 z-11 pointer-events-none" />
      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" style={{ transform: settings.mirror ? 'scaleX(-1)' : 'none', opacity: 0.6 }} />
      <canvas ref={skeletonCanvasRef} className="absolute inset-0 z-12 pointer-events-none" />

      <div ref={airCursorRef} className="fixed z-[100] pointer-events-none rounded-full transition-[width,height] duration-200"
        style={{
          width: gesture === 'erase' ? 60 : settings.brushSize + 10, height: gesture === 'erase' ? 60 : settings.brushSize + 10,
          background: gesture === 'erase' ? 'rgba(255,60,172,0.2)' : `${settings.brushColor}44`,
          border: `2px solid ${gesture === 'erase' ? '#ff3cac' : settings.brushColor}`,
          boxShadow: `0 0 10px ${gesture === 'erase' ? '#ff3cac' : settings.brushColor}88`,
          transform: 'translate(-50%, -50%)'
        }}
      />

      <Toolbar {...settings} tool={tool} canUndo={canUndo} canRedo={false} onColorChange={(c) => updateSettings({ brushColor: c })} onSizeChange={(s) => updateSettings({ brushSize: s })} onOpacityChange={(o) => updateSettings({ opacity: o })} onToolChange={(t) => setTool(t)} onParticleToggle={(v) => updateSettings({ particleTrails: v })} onSkeletonToggle={(v) => updateSettings({ showSkeleton: v })} onSmoothingToggle={(v) => updateSettings({ smoothing: v })} onUndo={undo} onRedo={redo} onClear={clearCanvas} onSave={saveCanvas} onAutoSwitchToggle={(v) => updateSettings({ autoToolSwitch: v })} autoToolSwitch={settings.autoToolSwitch} scribbleMode={settings.scribbleMode} onScribbleToggle={(v) => updateSettings({ scribbleMode: v })} />

      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 32, opacity: 1 }}
        className="absolute top-0 left-1/2 -translate-x-1/2 z-30"
      >
        <h1 className="holographic-text text-3xl tracking-[0.4em]">AIR DRAW</h1>
      </motion.header>

        {(isRecognizing || ocrStatus) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`absolute bottom-24 left-1/2 -translate-x-1/2 z-50 glass-panel px-4 py-2 flex items-center gap-2 ${ocrStatus?.includes('Failed') ? 'border-pink-500/30' : 'border-yellow-500/30'}`}
          >
            <div className={`w-2 h-2 rounded-full animate-pulse ${ocrStatus?.includes('Failed') ? 'bg-pink-500' : 'bg-yellow-500'}`} />
            <span className={`text-[10px] font-bold uppercase tracking-widest ${ocrStatus?.includes('Failed') ? 'text-pink-500' : 'text-yellow-500'}`}>
              {ocrStatus || 'AI: Recognizing Ink...'}
            </span>
          </motion.div>
        )}

        {!isLoading && (
          <>
            <GestureHUD gesture={gesture} confidence={confidence} isDrawing={isDrawing} handDetected={gesture !== 'idle'} scribbleMode={settings.scribbleMode} isRecognizing={isRecognizing} />
            <StatusBar fps={fpsRef.current.fps} handDetected={gesture !== 'idle'} cameraActive={!error} strokeCount={strokesRef.current.length} gesture={gesture} />
          </>
        )}

      <InstructionsModal visible={showInstructions} onClose={() => setShowInstructions(false)} />
      
      <MeaningSidebar 
        data={meaningData} 
        visualUrl={visualUrl}
        mathResult={mathResult}
        isLoading={isSearchingMeaning} 
        isLoadingVisual={isLoadingVisual}
        isVisible={showMeaning} 
        onClose={() => setShowMeaning(false)} 
      />
    </div>
  )
}