import {
  useRef,
  useMemo,
  useEffect,
  useState,
  useCallback,
  type CSSProperties,
  type MutableRefObject,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'

const TEXT_STYLE: CSSProperties = {
  fontFamily: '"Courier New", Courier, monospace',
  color: '#7DD3FC',
  textShadow: '0 0 20px rgba(125, 211, 252, 0.8)',
}

const LINE_1 = 'Welcome Explorer...'
const LINE_2 = 'You have entered'
const LINE_3 = 'The Chathuranga System'
const LINE_4 = 'Explore the galaxy and discover my journey.'

const WARP_LINE_COUNT = 100

function WarpLines({ warpLength }: { warpLength: MutableRefObject<number> }) {
  const linesRef = useRef<THREE.LineSegments>(null)

  const { directions, geometry, maxStretches } = useMemo(() => {
    const dirs: THREE.Vector3[] = []
    const stretches: number[] = []
    const positions = new Float32Array(WARP_LINE_COUNT * 6)

    for (let i = 0; i < WARP_LINE_COUNT; i++) {
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
      ).normalize()

      const stretch = 80 + Math.random() * 70
      dirs.push(dir)
      stretches.push(stretch)

      const i6 = i * 6
      positions[i6] = 0
      positions[i6 + 1] = 0
      positions[i6 + 2] = 0
      positions[i6 + 3] = 0
      positions[i6 + 4] = 0
      positions[i6 + 5] = 0
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { directions: dirs, geometry: geo, maxStretches: stretches }
  }, [])

  useFrame(() => {
    if (!linesRef.current) return
    const pos = linesRef.current.geometry.attributes.position.array as Float32Array
    const len = warpLength.current

    for (let i = 0; i < WARP_LINE_COUNT; i++) {
      const stretch = maxStretches[i] * (len / 120)
      const i6 = i * 6
      const dir = directions[i]
      pos[i6 + 3] = dir.x * stretch
      pos[i6 + 4] = dir.y * stretch
      pos[i6 + 5] = dir.z * stretch
    }

    linesRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial color="#7DD3FC" transparent opacity={0.85} blending={THREE.AdditiveBlending} />
    </lineSegments>
  )
}

function IntroGalaxy({ opacity }: { opacity: MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null)

  const starGeometry = useMemo(() => {
    const count = 600
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 30 + Math.random() * 120
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  useFrame(() => {
    if (!groupRef.current) return
    const o = opacity.current
    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
        const mat = child.material
        if (mat && 'opacity' in mat) {
          const material = mat as THREE.Material & { opacity: number }
          if (child instanceof THREE.Mesh && child.geometry.type === 'TorusGeometry') {
            material.opacity = o * 0.35
          } else if (child instanceof THREE.Points) {
            material.opacity = o * 0.7
          } else {
            material.opacity = o
          }
        }
      }
    })
    groupRef.current.rotation.y += 0.0008
  })

  return (
    <group ref={groupRef}>
      <points geometry={starGeometry}>
        <pointsMaterial
          size={0.35}
          color="#7DD3FC"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      <mesh>
        <sphereGeometry args={[5, 32, 32]} />
        <meshBasicMaterial color="#FFB833" transparent opacity={0} />
      </mesh>

      <mesh>
        <sphereGeometry args={[6.5, 32, 32]} />
        <meshBasicMaterial
          color="#FF8C00"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {[25, 38, 52, 65, 78].map((radius, i) => (
        <mesh key={radius} rotation={[Math.PI / 2, 0, (i * Math.PI) / 2.5]}>
          <torusGeometry args={[radius, 0.04, 8, 64]} />
          <meshBasicMaterial color="#334155" transparent opacity={0} />
        </mesh>
      ))}
    </group>
  )
}

interface LandingWorldProps {
  warpLength: MutableRefObject<number>
  galaxyOpacity: MutableRefObject<number>
  onCameraReady: (camera: THREE.PerspectiveCamera) => void
}

function LandingWorld({ warpLength, galaxyOpacity, onCameraReady }: LandingWorldProps) {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(0, 0, 200)
    onCameraReady(camera as THREE.PerspectiveCamera)
  }, [camera, onCameraReady])

  return (
    <>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={0.15} />
      <WarpLines warpLength={warpLength} />
      <IntroGalaxy opacity={galaxyOpacity} />
    </>
  )
}

function typewriter(
  text: string,
  setter: (v: string) => void,
  duration: number,
): gsap.core.Tween {
  const proxy = { progress: 0 }
  return gsap.to(proxy, {
    progress: text.length,
    duration,
    ease: 'none',
    onUpdate: () => {
      setter(text.slice(0, Math.round(proxy.progress)))
    },
  })
}

export default function LandingScene() {
  const navigate = useNavigate()
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const warpLength = useRef(0)
  const galaxyOpacity = useRef(0)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const ctaPulseRef = useRef<gsap.core.Tween | null>(null)

  const letterboxTopRef = useRef<HTMLDivElement>(null)
  const letterboxBottomRef = useRef<HTMLDivElement>(null)
  const textContainerRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLButtonElement>(null)

  const [line1, setLine1] = useState('')
  const [line2, setLine2] = useState('')
  const [line3, setLine3] = useState('')
  const [line4, setLine4] = useState('')
  const [showCta, setShowCta] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [cameraReady, setCameraReady] = useState(false)

  const handleCameraReady = useCallback((camera: THREE.PerspectiveCamera) => {
    cameraRef.current = camera
    setCameraReady(true)
  }, [])

  useEffect(() => {
    if (!cameraReady || !cameraRef.current) return

    const camera = cameraRef.current
    const warp = { length: 0 }
    const galaxy = { opacity: 0 }

    const syncWarp = () => {
      warpLength.current = warp.length
    }
    const syncGalaxy = () => {
      galaxyOpacity.current = galaxy.opacity
    }

    const tl = gsap.timeline()
    timelineRef.current = tl

    // Phase 1 — Warp Entry (0–3s)
    tl.to(warp, {
      length: 120,
      duration: 3,
      ease: 'power2.in',
      onUpdate: syncWarp,
    })

    // Phase 2 — Galaxy Reveal (3–6s)
    tl.to(
      camera.position,
      { z: 60, duration: 3, ease: 'power2.out' },
      3,
    )

    tl.to(
      galaxy,
      {
        opacity: 1,
        duration: 3,
        ease: 'power2.out',
        onUpdate: syncGalaxy,
      },
      3,
    )

    if (letterboxTopRef.current && letterboxBottomRef.current) {
      tl.to(
        [letterboxTopRef.current, letterboxBottomRef.current],
        { height: '0vh', duration: 3, ease: 'power2.out' },
        3,
      )
    }

    // Phase 3 — Text Reveal (6–9s)
    if (textContainerRef.current) {
      tl.fromTo(textContainerRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 6)
    }

    tl.add(() => typewriter(LINE_1, setLine1, 1.5), 6)
    tl.add(() => typewriter(LINE_2, setLine2, 0.8), 7.5)
    tl.add(() => typewriter(LINE_3, setLine3, 1.0), 8.3)
    tl.add(() => typewriter(LINE_4, setLine4, 0.9), 9.2)

    // Phase 4 — CTA (9+s)
    tl.add(() => {
      setShowCta(true)
      requestAnimationFrame(() => {
        if (!ctaRef.current) return
        gsap.fromTo(
          ctaRef.current,
          { opacity: 0, scale: 0.8 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: 'back.out(1.7)',
            onComplete: () => {
              ctaPulseRef.current = gsap.to(ctaRef.current, {
                boxShadow: '0 0 30px rgba(0, 255, 255, 0.55)',
                repeat: -1,
                yoyo: true,
                duration: 1.2,
              })
            },
          },
        )
      })
    }, 9)

    return () => {
      tl.kill()
      ctaPulseRef.current?.kill()
    }
  }, [cameraReady])

  const handleStartMission = () => {
    if (isTransitioning || !cameraRef.current) return
    setIsTransitioning(true)
    timelineRef.current?.kill()
    ctaPulseRef.current?.kill()

    const camera = cameraRef.current
    const zoomGalaxy = { opacity: galaxyOpacity.current }

    gsap.to(camera.position, {
      z: 5,
      duration: 1.8,
      ease: 'power2.in',
    })

    gsap.to(zoomGalaxy, {
      opacity: 1.4,
      duration: 1.8,
      ease: 'power2.in',
      onUpdate: () => {
        galaxyOpacity.current = zoomGalaxy.opacity
      },
      onComplete: () => navigate('/galaxy'),
    })
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <Canvas
        camera={{ position: [0, 0, 200], fov: 60, near: 0.1, far: 500 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#000000' }}
      >
        <LandingWorld
          warpLength={warpLength}
          galaxyOpacity={galaxyOpacity}
          onCameraReady={handleCameraReady}
        />
      </Canvas>

      <div
        ref={letterboxTopRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '12vh',
          background: '#000000',
          zIndex: 30,
          pointerEvents: 'none',
        }}
      />
      <div
        ref={letterboxBottomRef}
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '12vh',
          background: '#000000',
          zIndex: 30,
          pointerEvents: 'none',
        }}
      />

      <div
        ref={textContainerRef}
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 20,
          pointerEvents: 'none',
          opacity: 0,
          gap: '12px',
          padding: '0 24px',
          textAlign: 'center',
        }}
      >
        <p style={{ ...TEXT_STYLE, fontSize: '18px', minHeight: '1.5em', margin: 0 }}>
          {line1}
          <span style={{ opacity: line1.length < LINE_1.length && line1.length > 0 ? 1 : 0 }}>
            |
          </span>
        </p>
        <p style={{ ...TEXT_STYLE, fontSize: '16px', minHeight: '1.5em', margin: 0 }}>
          {line2}
        </p>
        <p
          style={{
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: 'clamp(28px, 5vw, 48px)',
            fontWeight: 700,
            color: '#FFD700',
            textShadow: '0 0 30px rgba(255, 215, 0, 0.9), 0 0 60px rgba(255, 140, 0, 0.5)',
            minHeight: '1.2em',
            margin: '8px 0',
            letterSpacing: '0.06em',
          }}
        >
          {line3}
        </p>
        <p
          style={{
            ...TEXT_STYLE,
            fontSize: '14px',
            maxWidth: '480px',
            minHeight: '1.5em',
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          {line4}
        </p>
      </div>

      {showCta && (
        <button
          ref={ctaRef}
          type="button"
          onClick={handleStartMission}
          disabled={isTransitioning}
          style={{
            position: 'fixed',
            bottom: '10vh',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#7DD3FC',
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid #00ffff',
            borderRadius: '4px',
            padding: '14px 36px',
            cursor: isTransitioning ? 'wait' : 'pointer',
            opacity: 0,
            boxShadow: '0 0 16px rgba(0, 255, 255, 0.25)',
          }}
          onMouseEnter={(e) => {
            if (isTransitioning) return
            e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.7)'
            e.currentTarget.style.background = 'rgba(0, 40, 60, 0.85)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 0 16px rgba(0, 255, 255, 0.25)'
            e.currentTarget.style.background = 'rgba(0, 0, 0, 0.72)'
          }}
        >
          {isTransitioning ? 'Launching...' : 'Start Mission'}
        </button>
      )}
    </div>
  )
}
