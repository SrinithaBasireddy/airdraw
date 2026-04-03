import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Air Draw — Draw in the Air with Hand Gestures',
  description:
    'A gesture-powered drawing canvas. Use your index finger to draw, open palm to erase, pinch to pan. No mouse needed — just wave your hand.',
  keywords: ['air draw', 'hand gesture drawing', 'mediapipe', 'webcam art', 'gesture recognition'],
  authors: [{ name: 'Air Draw' }],
  openGraph: {
    title: 'Air Draw — Gesture Drawing in the Air',
    description: 'Draw in the air with your hands. Powered by MediaPipe hand tracking.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#04060e" />
      </head>
      <body style={{ backgroundColor: '#04060e', color: 'white', overflow: 'hidden' }}>
        {children}
      </body>
    </html>
  )
}