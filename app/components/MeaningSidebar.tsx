'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export type Definition = {
  word: string
  phonetic?: string
  meanings: {
    partOfSpeech: string
    definitions: {
      definition: string
      example?: string
    }[]
  }[]
}

type Props = {
  data: Definition | null
  visualUrl : string | null
  mathResult: string | null
  isLoading: boolean
  isLoadingVisual: boolean
  isVisible: boolean
  onClose: () => void
}

export default function MeaningSidebar({ data, visualUrl, mathResult, isLoading, isLoadingVisual, isVisible, onClose }: Props) {
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop (Faint) */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-[2px]"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-[320px] md:w-[400px] z-[70] glass-panel border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">AI Semantic Analysis</h2>
              <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white/40">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              {/* ✨ AI Vision Card */}
              <AnimatePresence>
                {isVisible && (visualUrl || isLoadingVisual) && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 relative aspect-video rounded-2xl overflow-hidden glass-panel border border-white/10 group"
                  >
                    {isLoadingVisual ? (
                      <div className="absolute inset-0 bg-white/5 animate-pulse flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white/10 uppercase tracking-[0.2em]">Synthesizing Vision...</span>
                      </div>
                    ) : (
                      <>
                        <img 
                          src={visualUrl || ''} 
                          alt="AI Vision"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                          <span className="text-[8px] font-bold text-white/60 uppercase tracking-widest">Vision: Synchronized</span>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 🧮 Smart Calculator Result */}
              <AnimatePresence>
                {isVisible && mathResult && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-8 p-6 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col items-center justify-center gap-2 shadow-[0_0_30px_rgba(6,182,212,0.15)]"
                  >
                    <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-[0.2em] opacity-60">AI Calculation: Synchronized</span>
                    <div className="text-4xl font-black text-cyan-400 holographic-text tracking-wider">
                      {mathResult}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center gap-4">
                  <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
                  <span className="text-[10px] font-bold text-cyan-500/40 uppercase tracking-widest">Querying Lexicon...</span>
                </div>
              ) : data ? (
                <div className="space-y-8">
                  <header>
                    <h1 className="text-4xl font-bold text-white tracking-tight mb-2 holographic-text uppercase">{data.word}</h1>
                    {data.phonetic && <span className="text-cyan-400/60 font-mono text-sm">{data.phonetic}</span>}
                  </header>

                  <div className="space-y-6">
                    {data.meanings.map((m, i) => (
                      <section key={i} className="space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="px-2 py-0.5 rounded bg-white/5 text-[9px] font-bold uppercase text-white/40 border border-white/5">{m.partOfSpeech}</span>
                          <div className="flex-1 h-px bg-white/5" />
                        </div>
                        <ul className="space-y-4">
                          {m.definitions.slice(0, 2).map((d, di) => (
                            <li key={di} className="space-y-2">
                              <p className="text-white/80 leading-relaxed text-sm">{d.definition}</p>
                              {d.example && (
                                <p className="text-white/30 text-xs italic border-l-2 border-white/10 pl-3">"{d.example}"</p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <span className="text-4xl mb-4">🔍</span>
                  <p className="text-sm font-medium">Definition not identified.</p>
                  <p className="text-[10px] uppercase tracking-widest mt-1">Try writing a common English word.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 bg-white/[0.02] border-t border-white/5">
              <p className="text-[8px] text-white/20 uppercase tracking-[0.2em] text-center font-medium">Powered by Lexical Intelligence v2.0</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
