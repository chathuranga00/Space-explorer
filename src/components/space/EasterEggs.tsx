import { useRef } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { useSpaceStore } from '../../store/spaceStore'

const BLACK_HOLE_POS = new THREE.Vector3(120, 0, -40)
const SATELLITE_POS = new THREE.Vector3(-80, 30, 20)
const ARTIFACT_POS = new THREE.Vector3(0, -60, 30)
export default function EasterEggs() {
  const { camera } = useThree()
  const blackHoleRef = useRef<THREE.Group>(null)
  const diskRef = useRef<THREE.Mesh>(null)
  const satelliteRef = useRef<THREE.Group>(null)
  const artifactRef = useRef<THREE.Mesh>(null)

  const { discoverEasterEgg, setActiveEasterEgg, isWormholing } = useSpaceStore()

  useFrame((_, delta) => {
    if (isWormholing) return

    const camDist = camera.position.distanceTo(BLACK_HOLE_POS)
    if (blackHoleRef.current) {
      blackHoleRef.current.visible = camDist < 100
    }

    if (diskRef.current) {
      diskRef.current.rotation.z += delta * 1.2
    }

    if (satelliteRef.current) {
      satelliteRef.current.rotation.y += delta * 0.8
      satelliteRef.current.rotation.x = Math.sin(Date.now() * 0.001) * 0.2
    }

    if (artifactRef.current) {
      artifactRef.current.rotation.x += delta * 0.5
      artifactRef.current.rotation.y += delta * 0.7
      const pulse = 0.6 + Math.sin(Date.now() * 0.003) * 0.4
      const mat = artifactRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = pulse
    }
  })

  const handleClick = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    discoverEasterEgg(id)
    setActiveEasterEgg(id)
  }

  return (
    <group>
      {/* Hidden Black Hole */}
      <group ref={blackHoleRef} position={BLACK_HOLE_POS} visible={false}>
        <mesh onClick={handleClick('black-hole')}>
          <sphereGeometry args={[0.8, 16, 16]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
        <mesh ref={diskRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.2, 0.12, 8, 48]} />
          <meshBasicMaterial
            color="#A855F7"
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <pointLight color="#A855F7" intensity={1.5} distance={15} />
      </group>

      {/* Lost Satellite */}
      <group
        ref={satelliteRef}
        position={SATELLITE_POS}
        onClick={handleClick('satellite')}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'auto' }}
      >
        <mesh>
          <boxGeometry args={[0.6, 0.4, 0.4]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.8, 0.05, 0.3]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[-0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.8, 0.05, 0.3]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
        </mesh>
      </group>

      {/* Alien Artifact */}
      <mesh
        ref={artifactRef}
        position={ARTIFACT_POS}
        onClick={handleClick('artifact')}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'auto' }}
      >
        <icosahedronGeometry args={[1.2, 0]} />
        <meshBasicMaterial
          color="#22d3ee"
          wireframe
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <pointLight position={ARTIFACT_POS.toArray()} color="#22d3ee" intensity={2} distance={20} />
    </group>
  )
}
