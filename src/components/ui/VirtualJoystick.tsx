import { useRef, useCallback } from 'react'
import { useControlStore } from '../../store/controlStore'
import { useQualityStore } from '../../store/qualityStore'

const PAD_SIZE = 110
const THUMB_SIZE = 44
const MAX_RADIUS = (PAD_SIZE - THUMB_SIZE) / 2

interface ThumbPadProps {
  side: 'left' | 'right'
  onMove: (x: number, y: number) => void
}

function ThumbPad({ side, onMove }: ThumbPadProps) {
  const padRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const activeTouch = useRef<number | null>(null)
  const center = useRef({ x: 0, y: 0 })

  const updateThumb = useCallback(
    (clientX: number, clientY: number) => {
      const dx = clientX - center.current.x
      const dy = clientY - center.current.y
      const dist = Math.hypot(dx, dy)
      const clamped = Math.min(dist, MAX_RADIUS)
      const angle = Math.atan2(dy, dx)
      const nx = (Math.cos(angle) * clamped) / MAX_RADIUS
      const ny = (Math.sin(angle) * clamped) / MAX_RADIUS

      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate(${Math.cos(angle) * clamped}px, ${Math.sin(angle) * clamped}px)`
      }

      onMove(nx, -ny)
    },
    [onMove],
  )

  const reset = useCallback(() => {
    if (thumbRef.current) thumbRef.current.style.transform = 'translate(0, 0)'
    onMove(0, 0)
    activeTouch.current = null
  }, [onMove])

  const onTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    if (activeTouch.current !== null) return
    const touch = e.changedTouches[0]
    activeTouch.current = touch.identifier
    if (padRef.current) {
      const rect = padRef.current.getBoundingClientRect()
      center.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    updateThumb(touch.clientX, touch.clientY)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i]
      if (touch.identifier === activeTouch.current) {
        updateThumb(touch.clientX, touch.clientY)
      }
    }
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === activeTouch.current) reset()
    }
  }

  return (
    <div
      ref={padRef}
      className={`vjoy-pad vjoy-pad-${side}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <div ref={thumbRef} className="vjoy-thumb" />
    </div>
  )
}

export default function VirtualJoystick() {
  const isTouch = useQualityStore((s) => s.isTouch)
  const { setMove, setLook } = useControlStore()

  if (!isTouch) return null

  return (
    <>
      <style>{joystickStyles}</style>
      <div className="vjoy-container">
        <ThumbPad side="left" onMove={setMove} />
        <ThumbPad side="right" onMove={setLook} />
      </div>
    </>
  )
}

const joystickStyles = `
  .vjoy-container {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 70;
  }

  .vjoy-pad {
    position: fixed;
    bottom: 100px;
    width: ${PAD_SIZE}px;
    height: ${PAD_SIZE}px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.35);
    border: 2px solid rgba(6, 182, 212, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: auto;
    touch-action: none;
  }

  .vjoy-pad-left { left: 20px; }
  .vjoy-pad-right { right: 20px; }

  .vjoy-thumb {
    width: ${THUMB_SIZE}px;
    height: ${THUMB_SIZE}px;
    border-radius: 50%;
    background: rgba(6, 182, 212, 0.45);
    border: 2px solid rgba(125, 211, 252, 0.6);
    box-shadow: 0 0 12px rgba(6, 182, 212, 0.4);
    transform: translate(0, 0);
    transition: background 0.15s;
  }

  .vjoy-pad:active .vjoy-thumb {
    background: rgba(6, 182, 212, 0.65);
  }

  @media (min-width: 768px) {
    .vjoy-container { display: none; }
  }
`
