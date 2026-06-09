import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useQualityStore } from '../../store/qualityStore'

export default function GalaxyParticles() {
  const count = useQualityStore((s) => s.galaxyParticleCount)
  const pointsRef = useRef<THREE.Points>(null)

  const { geometry, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const particleSeeds = Array.from({ length: count }, () => ({
      radius: 15 + Math.random() * 100,
      speed: 0.02 + Math.random() * 0.08,
      offset: Math.random() * Math.PI * 2,
      y: (Math.random() - 0.5) * 30,
    }))

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return { geometry: geo, seeds: particleSeeds }
  }, [count])

  useFrame((state) => {
    if (!pointsRef.current) return
    const elapsed = state.clock.getElapsedTime()
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array

    seeds.forEach((seed, i) => {
      const angle = elapsed * seed.speed + seed.offset
      positions[i * 3] = Math.cos(angle) * seed.radius
      positions[i * 3 + 1] = seed.y + Math.sin(elapsed * 0.5 + seed.offset) * 2
      positions[i * 3 + 2] = Math.sin(angle) * seed.radius
    })

    pointsRef.current.geometry.attributes.position.needsUpdate = true
    pointsRef.current.rotation.y = elapsed * 0.01
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.25}
        color="#7DD3FC"
        transparent
        opacity={0.35}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
