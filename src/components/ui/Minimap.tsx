import { useRef, useEffect, useState, useCallback } from 'react'
import { GALAXY_PLANETS } from '../../data/galaxyPlanets'
import { useSpaceStore } from '../../store/spaceStore'
import type { PlanetSection } from '../space/Planet'

const SIZE = 160
const CENTER = SIZE / 2
const MAP_RANGE = 130

interface MinimapProps {
  planetPositionsRef: { current: Partial<Record<PlanetSection, [number, number, number]>> }
}

function worldToCanvas(x: number, z: number): [number, number] {
  const cx = CENTER + (x / MAP_RANGE) * (CENTER - 12)
  const cy = CENTER + (z / MAP_RANGE) * (CENTER - 12)
  return [cx, cy]
}

export default function Minimap({ planetPositionsRef }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { shipPosition, isWormholing } = useSpaceStore()
  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, SIZE, SIZE)

    ctx.save()
    ctx.beginPath()
    ctx.arc(CENTER, CENTER, CENTER - 2, 0, Math.PI * 2)
    ctx.clip()

    const gradient = ctx.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, CENTER)
    gradient.addColorStop(0, 'rgba(15, 23, 42, 0.95)')
    gradient.addColorStop(1, 'rgba(2, 6, 23, 0.98)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, SIZE, SIZE)

    ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(CENTER, CENTER, CENTER - 4, 0, Math.PI * 2)
    ctx.stroke()

    ctx.fillStyle = 'rgba(255, 180, 50, 0.9)'
    ctx.beginPath()
    ctx.arc(CENTER, CENTER, 4, 0, Math.PI * 2)
    ctx.fill()

    GALAXY_PLANETS.forEach((planet) => {
      const pos = planetPositionsRef.current[planet.section]
      if (!pos) return
      const [cx, cy] = worldToCanvas(pos[0], pos[2])

      ctx.fillStyle = planet.color
      ctx.shadowColor = planet.color
      ctx.shadowBlur = 6
      ctx.beginPath()
      ctx.arc(cx, cy, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    })

    const [px, py] = worldToCanvas(shipPosition.x, shipPosition.z)
    ctx.save()
    ctx.translate(px, py)
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = '#ffffff'
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.moveTo(0, -7)
    ctx.lineTo(5, 5)
    ctx.lineTo(-5, 5)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    ctx.restore()

    ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(CENTER, CENTER, CENTER - 1, 0, Math.PI * 2)
    ctx.stroke()
  }, [planetPositionsRef, shipPosition.x, shipPosition.z])

  useEffect(() => {
    if (isWormholing) return
    let frame: number
    const loop = () => {
      draw()
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [draw, isWormholing])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top

    let found: string | null = null
    for (const planet of GALAXY_PLANETS) {
      const pos = planetPositionsRef.current[planet.section]
      if (!pos) continue
      const [cx, cy] = worldToCanvas(pos[0], pos[2])
      const dist = Math.hypot(mx - cx, my - cy)
      if (dist < 10) {
        found = planet.label
        break
      }
    }
    setHoveredPlanet(found)
  }

  if (isWormholing) return null

  return (
    <div className="minimap-wrapper" style={{ width: SIZE, height: SIZE }}>
      {hoveredPlanet && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '8px',
            padding: '4px 10px',
            background: 'rgba(2, 6, 23, 0.9)',
            border: '1px solid rgba(6, 182, 212, 0.4)',
            borderRadius: '4px',
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: '#7DD3FC',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {hoveredPlanet}
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredPlanet(null)}
        style={{
          width: SIZE,
          height: SIZE,
          borderRadius: '50%',
          cursor: 'crosshair',
          display: 'block',
        }}
      />
      <style>{`
        .minimap-wrapper {
          position: fixed;
          bottom: 24px;
          left: 24px;
          z-index: 55;
        }
        @media (max-width: 767px) {
          .minimap-wrapper {
            top: 56px;
            bottom: auto;
            left: 12px;
            width: 120px !important;
            height: 120px !important;
          }
          .minimap-wrapper canvas {
            width: 120px !important;
            height: 120px !important;
          }
        }
      `}</style>
    </div>
  )
}
