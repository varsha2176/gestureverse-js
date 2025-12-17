import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GestureVerse - Hand Gesture Visual Effects',
  description: 'Control stunning visual effects with hand gestures using MediaPipe and WebGL',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}