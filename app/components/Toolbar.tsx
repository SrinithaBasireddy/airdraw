'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

type Props = {
  brushColor: string
  brushSize: number
  opacity: number
  tool: 'brush' | 'eraser'
  particleTrails: boolean
  showSkeleton: boolean
  smoothing: boolean
  onColorChange: (color: string) => void
  onSizeChange: (size: number) => void
  onOpacityChange: (opacity: number) => void
  onToolChange: (tool: 'brush' | 'eraser') => void
  onParticleToggle: (v: boolean) => void
  onSkeletonToggle: (v: boolean) => void
  onSmoothingToggle: (v: boolean) => void
  onUndo: () => void
  onRedo: () => void
  onClear: () => void
  onSave: () => void
  canUndo: boolean
  canRedo: boolean
  autoToolSwitch: boolean
  onAutoSwitchToggle: (v: boolean) => void
  scribbleMode: boolean
  onScribbleToggle: (v: boolean) => void
}

const PRESET_COLORS = [
  '#ffffff', '#00f5ff', '#ff3cac', '#ffd700',
  '#6c63ff', '#00ff88', '#ff6b35', '#c0392b',
]

export default function Toolbar({
  brushColor, brushSize, tool, onColorChange, onSizeChange,
  onToolChange, onUndo, onClear, onSave, canUndo,
  scribbleMode, onScribbleToggle
}: Props) {
  return (
    <div className="absolute top-0 left-0 w-full h-20 pointer-events-none z-40 flex items-start justify-between px-8 py-4">
      {/* 🎨 Top-Left: Mode Area */}
      <div className="flex items-center gap-4 pointer-events-auto">
        <button 
          onClick={() => onToolChange(tool === 'brush' ? 'eraser' : 'brush')}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl glass-panel ${tool === 'eraser' ? 'border-pink-500/50 text-pink-400' : 'border-cyan-500/50 text-cyan-400'}`}
        >
          {tool === 'eraser' ? '🧹' : '🖌️'}
        </button>

        <button 
          onClick={() => onScribbleToggle(!scribbleMode)}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl glass-panel transition-all ${scribbleMode ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.4)] text-yellow-400' : 'border-white/10 text-white/20'}`}
          title="Magic Scribble (Handwriting to Text)"
        >
          {scribbleMode ? '✨' : '✍️'}
        </button>
      </div>

      {/* 🚀 Top-Center: Brush Settings (Rich Gold Focus) */}
      <div className="flex items-center gap-6 glass-panel rounded-full px-6 py-2.5 pointer-events-auto border-white/5">
        <div className="flex items-center gap-2">
          {PRESET_COLORS.map(c => (
            <button 
              key={c}
              onClick={() => onColorChange(c)}
              className="w-6 h-6 rounded-full transition-transform hover:scale-125"
              style={{ 
                backgroundColor: c, 
                border: brushColor === c ? '2px solid white' : '1px solid rgba(255,255,255,0.1)',
                boxShadow: brushColor === c ? `0 0 12px ${c}` : 'none'
              }}
            />
          ))}
        </div>
        <div className="w-px h-4 bg-white/10" />
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Weight</span>
          <input 
            type="range" min="2" max="60" value={brushSize} 
            onChange={(e) => onSizeChange(Number(e.target.value))} 
            className="w-32 toolbar-slider"
          />
          <span className="text-[10px] font-mono text-white/60 w-6">{brushSize}</span>
        </div>
      </div>

      {/* 🚩 Top-Right: Action Cluster */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onUndo} disabled={!canUndo} className={`w-10 h-10 rounded-xl flex items-center justify-center glass-panel ${!canUndo ? 'opacity-20' : 'hover:bg-white/10'}`}>↩️</motion.button>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onClear} className="w-10 h-10 rounded-xl flex items-center justify-center glass-panel hover:bg-red-500/10 text-red-500">🗑️</motion.button>
        <motion.button whileTap={{ scale: 0.95 }} onClick={onSave} className="px-5 h-10 rounded-xl flex items-center gap-2 glass-panel border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/10 font-bold text-[10px] uppercase tracking-widest">Save PNG 📥</motion.button>
      </div>
    </div>
  )
}
