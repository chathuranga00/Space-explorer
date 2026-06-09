import { useRef, useMemo, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { isPointInCameraFrustum } from '../../utils/frustum'

const ASTEROID_COUNT = 200
const BELT_INNER = 42
const BELT_OUTER = 72

export default function AsteroidBelt() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const position = useMemo(() => new THREE.Vector3(), [])

  const instanceData = useMemo(() => {
    return Array.from({ length: ASTEROID_COUNT }, () => ({
      radius: BELT_INNER + Math.random() * (BELT_OUTER - BELT_INNER),
      angle: Math.random() * Math.PI * 2,
      y: (Math.random() - 0.5) * 6,
      scale: 0.15 + Math.random() * 0.45,
      rotSpeed: (Math.random() - 0.5) * 0.8,
      orbitSpeed: 0.02 + Math.random() * 0.06,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
    }))
  }, [])

  useLayoutEffect(() => {
    if (!meshRef.current) return
    instanceData.forEach((data, i) => {
      dummy.position.set(
        Math.cos(data.angle) * data.radius,
        data.y,
        Math.sin(data.angle) * data.radius,
      )
      dummy.rotation.set(data.rotX, data.rotY, data.rotZ)
      dummy.scale.setScalar(data.scale)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [instanceData, dummy])

  useFrame((state) => {
    if (!meshRef.current || !groupRef.current) return

    position.set(0, 0, 0)
    groupRef.current.getWorldPosition(position)
    const inFrustum = isPointInCameraFrustum(state.camera, position)
    groupRef.current.visible = inFrustum

    if (!inFrustum) return

    const elapsed = state.clock.getElapsedTime()

    instanceData.forEach((data, i) => {
      const angle = data.angle + elapsed * data.orbitSpeed
      dummy.position.set(
        Math.cos(angle) * data.radius,
        data.y + Math.sin(elapsed * 0.3 + data.angle) * 0.5,
        Math.sin(angle) * data.radius,
      )
      dummy.rotation.set(
        data.rotX + elapsed * data.rotSpeed,
        data.rotY + elapsed * data.rotSpeed * 0.7,
        data.rotZ + elapsed * data.rotSpeed * 0.5,
      )
      dummy.scale.setScalar(data.scale)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, ASTEROID_COUNT]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#6b7280"
          roughness={0.85}
          metalness={0.25}
          flatShading
        />
      </instancedMesh>
    </group>
  )
}
