import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { portfolioData } from '../../data/portfolio'
import { sunVertexShader, sunFragmentShader } from '../../shaders/sunShaders'
import { useQualityStore } from '../../store/qualityStore'

const FLARE_COUNT = 4

interface OrbitData {
  radius: number
  speed: number
  offset: number
  inclination: number
  tilt: number
}

interface FlareConfig {
  rotation: THREE.Euler
  axis: THREE.Vector3
  duration: number
}

function createOrbitData(count: number): OrbitData[] {
  return Array.from({ length: count }, () => ({
    radius: 8 + Math.random() * 2,
    speed: 0.15 + Math.random() * 0.45,
    offset: Math.random() * Math.PI * 2,
    inclination: (Math.random() - 0.5) * 1.2,
    tilt: Math.random() * Math.PI * 2,
  }))
}

function createFlareConfigs(): FlareConfig[] {
  return Array.from({ length: FLARE_COUNT }, (_, i) => {
    const axis = new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random() - 0.5,
    ).normalize()

    return {
      rotation: new THREE.Euler(
        (i / FLARE_COUNT) * Math.PI * 2,
        Math.random() * Math.PI,
        Math.random() * Math.PI * 0.5,
      ),
      axis,
      duration: 3 + Math.random() * 3,
    }
  })
}

export default function Sun() {
  const sunParticleCount = useQualityStore((s) => s.sunParticleCount)
  const sunSegments = useQualityStore((s) => s.sunSegments)
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const coronaRef = useRef<THREE.Mesh>(null)
  const particlesRef = useRef<THREE.Points>(null)
  const flareRefs = useRef<(THREE.Mesh | null)[]>([])
  const [hovered, setHovered] = useState(false)

  const shaderUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    [],
  )

  const orbitData = useMemo(() => createOrbitData(sunParticleCount), [sunParticleCount])
  const flareConfigs = useMemo(() => createFlareConfigs(), [])

  const particleGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(sunParticleCount * 3)
    const colors = new Float32Array(sunParticleCount * 3)

    const gold = new THREE.Color('#FFD700')
    const orange = new THREE.Color('#FF6B00')

    for (let i = 0; i < sunParticleCount; i++) {
      const orbit = orbitData[i]
      const angle = orbit.offset
      const x = Math.cos(angle) * orbit.radius
      const z = Math.sin(angle) * orbit.radius
      const y = Math.sin(orbit.inclination) * orbit.radius * 0.3

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      const mix = Math.random()
      const color = gold.clone().lerp(orange, mix)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geometry
  }, [orbitData, sunParticleCount])

  // GSAP 3 equivalent of legacy TweenMax.to() for solar flare rotation
  useEffect(() => {
    const tweens = flareRefs.current.map((flare, i) => {
      if (!flare) return null
      const config = flareConfigs[i]
      return gsap.to(flare.rotation, {
        x: `+=${Math.PI * 2 * config.axis.x}`,
        y: `+=${Math.PI * 2 * config.axis.y}`,
        z: `+=${Math.PI * 2 * config.axis.z}`,
        duration: config.duration,
        repeat: -1,
        ease: 'none',
      })
    })

    return () => {
      tweens.forEach((tween) => tween?.kill())
    }
  }, [flareConfigs])

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime()
    shaderUniforms.uTime.value = elapsed

    if (coronaRef.current) {
      const breathe = 1 + Math.sin(elapsed * 1.2) * 0.06
      coronaRef.current.scale.setScalar(breathe)
    }

    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position
      const arr = positions.array as Float32Array

      for (let i = 0; i < sunParticleCount; i++) {
        const orbit = orbitData[i]
        const angle = elapsed * orbit.speed + orbit.offset
        const r = orbit.radius

        const x = Math.cos(angle) * r * Math.cos(orbit.inclination)
        const y = Math.sin(angle + orbit.tilt) * r * Math.sin(orbit.inclination) * 0.6
        const z = Math.sin(angle) * r * Math.cos(orbit.inclination)

        arr[i * 3] = x
        arr[i * 3 + 1] = y
        arr[i * 3 + 2] = z
      }

      positions.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef}>
      <pointLight color="#FDB347" intensity={3} distance={200} decay={2} />

      {/* Main sphere — turbulent shader surface */}
      <mesh
        ref={coreRef}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <sphereGeometry args={[6, sunSegments, sunSegments]} />
        <shaderMaterial
          vertexShader={sunVertexShader}
          fragmentShader={sunFragmentShader}
          uniforms={shaderUniforms}
        />
      </mesh>

      {/* Corona — additive golden glow shell */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[7, sunSegments, sunSegments]} />
        <meshBasicMaterial
          color="#FFB833"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Solar flares — emissive planes */}
      {flareConfigs.map((config, i) => (
        <mesh
          key={i}
          ref={(el) => {
            flareRefs.current[i] = el
          }}
          rotation={config.rotation}
          position={[0, 0, 0]}
        >
          <planeGeometry args={[14, 2.5]} />
          <meshBasicMaterial
            color="#FF8C00"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Orbiting particle embers */}
      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          size={0.12}
          vertexColors
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Hover info panel */}
      <Html
        position={[0, 10, 0]}
        center
        distanceFactor={18}
        style={{
          pointerEvents: 'none',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.35s ease',
          transform: hovered ? 'translateY(0)' : 'translateY(8px)',
        }}
      >
        <div
          style={{
            fontFamily: '"Courier New", Courier, monospace',
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid #00ffff',
            borderRadius: '4px',
            padding: '12px 18px',
            minWidth: '260px',
            textAlign: 'center',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.15), inset 0 0 30px rgba(255, 180, 0, 0.05)',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '15px',
              fontWeight: 700,
              color: '#FFD700',
              letterSpacing: '0.05em',
            }}
          >
            {portfolioData.name}
          </p>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: '11px',
              color: '#00ffff',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {portfolioData.title}
          </p>
        </div>
      </Html>
    </group>
  )
}
