'use client'

import { motion } from 'framer-motion'

type Props = {
  fps: number
  handDetected: boolean
  cameraActive: boolean
  strokeCount: number
  gesture: string
}

export default function StatusBar({ fps, strokeCount, cameraActive }: Props) {
  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="absolute bottom-6 right-6 z-30 flex items-center gap-6 rounded-2xl px-6 py-2.5 glass-panel border-white/5"
    >
      {/* 🚀 Tech Stack Mini-Counters */}
      <div className="flex flex-col gap-0.5">
        <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest">Perf Matrix</span>
        <div className="flex items-center gap-2">
          <div className={`w-1 h-1 rounded-full ${fps >= 24 ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span className="text-[10px] font-mono text-white/60">{fps} <span className="text-[8px] opacity-40">FPS</span></span>
        </div>
      </div>

      <div className="w-px h-6 bg-white/5" />

      <div className="flex flex-col gap-0.5">
        <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest">Data Streams</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-white/60">{strokeCount} <span className="text-[8px] opacity-40">Strokes</span></span>
        </div>
      </div>

      <div className="w-px h-6 bg-white/5" />

      <div className="flex flex-col gap-0.5 items-end">
        <span className="text-[8px] font-bold text-white/10 uppercase tracking-widest">Optical Sensor</span>
        <div className="flex items-center gap-1.5 grayscale opacity-50">
          <div className={`w-1 h-1 rounded-full ${cameraActive ? 'bg-cyan-400' : 'bg-red-400'}`} />
          <span className="text-[8px] text-white/40">{cameraActive ? 'Active' : 'Error'}</span>
        </div>
      </div>
    </motion.div>
  )
}
