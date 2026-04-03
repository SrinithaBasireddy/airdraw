'use client'

import { motion, AnimatePresence } from 'framer-motion'

type Props = {
  visible: boolean
  onClose: () => void
}

const GESTURES = [
  {
    icon: '☝️',
    name: 'Draw',
    description: 'Extend your index finger and point at the screen',
    color: '#00f5ff',
    tip: 'Keep other fingers curled for best accuracy',
  },
  {
    icon: '✋',
    name: 'Erase',
    description: 'Open your full palm facing the camera',
    color: '#ff3cac',
    tip: 'Spread fingers wide for the largest eraser',
  },
  {
    icon: '🤏',
    name: 'Move / Pan',
    description: 'Pinch thumb and index finger together to pan the canvas',
    color: '#ffd700',
    tip: 'Move your hand while pinched to pan',
  },
  {
    icon: '✊',
    name: 'Rest / Idle',
    description: 'Close your fist to pause — nothing will be drawn',
    color: '#6c63ff',
    tip: 'Use this to reposition without drawing',
  },
]

const SHORTCUTS = [
  { key: 'Ctrl + Z', action: 'Undo last stroke' },
  { key: 'Ctrl + Y', action: 'Redo stroke' },
  { key: 'C', action: 'Clear canvas' },
  { key: 'S', action: 'Save as PNG' },
  { key: 'H', action: 'Toggle hand skeleton' },
  { key: 'I', action: 'Show this guide' },
]

export default function InstructionsModal({ visible, onClose }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0 z-40 flex items-center justify-center"
          style={{ background: 'rgba(4, 6, 14, 0.88)', backdropFilter: 'blur(16px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.88, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 10, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="rounded-3xl p-8 max-w-lg w-full mx-4 relative overflow-hidden"
            style={{
              background: 'rgba(10, 13, 28, 0.95)',
              border: '1px solid rgba(108,99,255,0.25)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.03), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Decorative gradient */}
            <div
              className="absolute top-0 inset-x-0 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(108,99,255,0.6), rgba(0,245,255,0.4), transparent)' }}
            />
            <div
              className="absolute -top-24 -right-24 w-48 h-48 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(108,99,255,0.12), transparent 70%)' }}
            />

            {/* Header */}
            <div className="text-center mb-6">
              <motion.div
                animate={{ rotate: [0, 10, -10, 5, 0] }}
                transition={{ repeat: Infinity, duration: 4, repeatDelay: 2 }}
                className="text-5xl mb-3 inline-block"
              >
                ✋
              </motion.div>
              <h2
                className="text-3xl font-bold mb-1"
                style={{
                  background: 'linear-gradient(135deg, #6c63ff, #00f5ff)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                Air Draw
              </h2>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Draw in the air with your hands — no mouse, no keyboard
              </p>
            </div>

            {/* Gestures */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {GESTURES.map((g, i) => (
                <motion.div
                  key={g.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * i }}
                  className="rounded-2xl p-3"
                  style={{
                    background: `${g.color}0d`,
                    border: `1px solid ${g.color}22`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{g.icon}</span>
                    <span className="font-semibold text-sm" style={{ color: g.color }}>
                      {g.name}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    {g.description}
                  </p>
                  <p className="text-xs mt-1 italic" style={{ color: `${g.color}88` }}>
                    💡 {g.tip}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Keyboard Shortcuts */}
            <div
              className="rounded-2xl p-4 mb-5"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <p className="text-xs uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Keyboard Shortcuts
              </p>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-4">
                {SHORTCUTS.map((s) => (
                  <div key={s.key} className="flex items-center gap-2">
                    <code
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        background: 'rgba(108,99,255,0.15)',
                        border: '1px solid rgba(108,99,255,0.2)',
                        color: 'rgba(108,99,255,0.9)',
                        fontFamily: 'monospace',
                      }}
                    >
                      {s.key}
                    </code>
                    <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{s.action}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <motion.button
              onClick={onClose}
              animate={{ boxShadow: ['0 0 20px rgba(108,99,255,0.3)', '0 0 50px rgba(0,245,255,0.5)', '0 0 20px rgba(108,99,255,0.3)'] }}
              transition={{ repeat: Infinity, duration: 2.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full py-3.5 rounded-2xl font-semibold text-sm"
              style={{
                background: 'linear-gradient(135deg, rgba(108,99,255,0.9), rgba(0,245,255,0.7))',
                border: '1px solid rgba(108,99,255,0.4)',
                color: 'white',
                cursor: 'pointer',
                letterSpacing: '0.04em',
              }}
            >
              Start Drawing 🎨
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
