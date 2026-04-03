'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Gesture } from '@/lib/types'

type Props = {
  gesture: Gesture
  confidence: number
  isDrawing: boolean
  handDetected: boolean
  scribbleMode: boolean
  isRecognizing: boolean
}

const GESTURE_CONFIG: Record<Gesture, { icon: string; label: string; color: string; bg: string }> = {
  draw: { icon: '☝️', label: 'Draw', color: '#00f5ff', bg: 'rgba(0, 245, 255, 0.1)' },
  hover: { icon: '✌️', label: 'Hover', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
  erase: { icon: '✋', label: 'Erase', color: '#ff3cac', bg: 'rgba(255, 60, 172, 0.1)' },
  move: { icon: '🤏', label: 'Move', color: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
  idle: { icon: '✊', label: 'Idle', color: 'rgba(255,255,255,0.4)', bg: 'rgba(255,255,255,0.02)' },
  unknown: { icon: '🖐️', label: 'Search', color: 'rgba(255,255,255,0.2)', bg: 'rgba(255,255,255,0.01)' },
}

export default function GestureHUD({ gesture, confidence, handDetected, scribbleMode, isRecognizing }: Props) {
  const config = GESTURE_CONFIG[gesture]

  return (
    <div className="absolute bottom-6 left-6 z-30 flex flex-col gap-2">
      {/* 📡 Detection Pill (Corner Anchored) */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 rounded-full px-3 py-1 text-[8px] uppercase font-bold tracking-widest self-start bg-black/40 border border-white/5 backdrop-blur-md"
      >
        <div className={`w-1 h-1 rounded-full ${handDetected ? 'bg-cyan-400' : 'bg-white/10'}`} />
        <span className={handDetected ? 'text-white/60' : 'text-white/10'}>
          {handDetected ? 'Tracking Live' : 'Scanner: Idle'}
        </span>
      </motion.div>

      {/* 🔮 Mode Indicator */}
      <AnimatePresence mode="wait">
        <motion.div
          key={gesture}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 glass-panel"
          style={{ borderLeft: `3px solid ${config.color}88` }}
        >
          <span className="text-xl">{config.icon}</span>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: config.color }}>{config.label}</span>
            <span className="text-[8px] font-mono text-white/20">{Math.round(confidence * 100)}%</span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ✨ Scribble Badge */}
      <AnimatePresence>
        {scribbleMode && (
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 bg-yellow-400/10 border border-yellow-400/20 text-yellow-500"
          >
            <span className="text-xs">✨</span>
            <span className="text-[10px] font-bold uppercase tracking-widest">Magic Scribble ON</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
