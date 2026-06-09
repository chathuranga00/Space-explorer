import { useRef, useMemo, useState, useLayoutEffect, useEffect } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { isPointInCameraFrustum } from '../../utils/frustum'
import { textureManager, TEXTURE_URLS } from '../../utils/textures'

export type PlanetSection = 'about' | 'skills' | 'projects' | 'education' | 'contact'

export interface PlanetProps {
  position: [number, number, number]
  radius: number
  orbitRadius: number
  orbitSpeed: number
  color: string
  emissiveColor?: string
  hasRings?: boolean
  hasAtmosphere?: boolean
  label: string
  section: PlanetSection
  onClick: (worldPosition: [number, number, number]) => void
}

function createPlanetMaterial(
  color: string,
  emissiveColor: string,
  surfaceMap: THREE.Texture | null,
) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: emissiveColor,
    emissiveIntensity: 0.35,
    roughness: 0.65,
    metalness: 0.15,
    map: surfaceMap ?? undefined,
  })
}

export default function Planet({
  position,
  radius,
  orbitRadius,
  orbitSpeed,
  color,
  emissiveColor,
  hasRings = false,
  hasAtmosphere = false,
  label,
  onClick,
}: PlanetProps) {
  const { camera } = useThree()
  const planetRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)
  const orbitGroupRef = useRef<THREE.Group>(null)
  const initialAngle = useRef(
    Math.atan2(position[2], position[0] !== 0 ? position[0] : orbitRadius),
  )
  const [hovered, setHovered] = useState(false)
  const [inFrustum, setInFrustum] = useState(true)
  const [surfaceMap, setSurfaceMap] = useState<THREE.Texture | null>(null)
  const lineRef = useRef<THREE.LineLoop>(null)
  const worldPos = useMemo(() => new THREE.Vector3(), [])

  const orbitY = position[1]

  useEffect(() => {
    textureManager.loadJpg(
      TEXTURE_URLS.planetSurface,
      (tex) => setSurfaceMap(tex),
      () => setSurfaceMap(null),
    )
  }, [])

  const dashedOrbitGeometry = useMemo(() => {
    const segments = 128
    const points: THREE.Vector3[] = []
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      points.push(
        new THREE.Vector3(
          Math.cos(theta) * orbitRadius,
          orbitY,
          Math.sin(theta) * orbitRadius,
        ),
      )
    }
    return new THREE.BufferGeometry().setFromPoints(points)
  }, [orbitRadius, orbitY])

  const lodObject = useMemo(() => {
    const emissive = emissiveColor ?? color
    const lod = new THREE.LOD()

    const levels: [number, number][] = [
      [0, 64],
      [20, 32],
      [50, 16],
    ]

    levels.forEach(([distance, segments]) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, segments, segments),
        createPlanetMaterial(color, emissive, surfaceMap),
      )
      lod.addLevel(mesh, distance)
    })

    return lod
  }, [radius, color, emissiveColor, surfaceMap])

  useEffect(() => {
    return () => {
      lodObject.levels.forEach((level) => {
        const mesh = level.object as THREE.Mesh
        mesh.geometry.dispose()
        ;(mesh.material as THREE.Material).dispose()
      })
    }
  }, [lodObject])

  useLayoutEffect(() => {
    lineRef.current?.computeLineDistances()
  }, [dashedOrbitGeometry])

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
    if (bodyRef.current) {
      gsap.to(bodyRef.current.scale, {
        x: 1.2,
        y: 1.2,
        z: 1.2,
        duration: 0.35,
        ease: 'power2.out',
      })
    }
  }

  const handlePointerOut = () => {
    setHovered(false)
    document.body.style.cursor = 'auto'
    if (bodyRef.current) {
      gsap.to(bodyRef.current.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.35,
        ease: 'power2.out',
      })
    }
  }

  useFrame((state) => {
    if (!planetRef.current) return

    const elapsed = state.clock.getElapsedTime()
    const angle = initialAngle.current + orbitSpeed * elapsed

    planetRef.current.position.set(
      Math.cos(angle) * orbitRadius,
      orbitY,
      Math.sin(angle) * orbitRadius,
    )

    worldPos.copy(planetRef.current.position)
    const visible = isPointInCameraFrustum(camera, worldPos)
    setInFrustum(visible)

    if (orbitGroupRef.current) {
      orbitGroupRef.current.visible = visible
    }

    if (!visible) return

    lodObject.update(camera)

    if (bodyRef.current) {
      bodyRef.current.rotation.y += 0.005
    }
  })

  return (
    <group>
      <group ref={orbitGroupRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, orbitY, 0]}>
          <torusGeometry args={[orbitRadius, 0.05, 8, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.08} depthWrite={false} />
        </mesh>

        <lineLoop ref={lineRef} geometry={dashedOrbitGeometry}>
          <lineDashedMaterial
            color={color}
            dashSize={4}
            gapSize={2}
            transparent
            opacity={0.45}
          />
        </lineLoop>
      </group>

      <group
        ref={planetRef}
        onClick={(e) => {
          e.stopPropagation()
          if (planetRef.current) {
            const { x, y, z } = planetRef.current.position
            onClick([x, y, z])
          }
        }}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <group ref={bodyRef}>
          <primitive object={lodObject} />

          {hasAtmosphere && inFrustum && (
            <mesh scale={1.15}>
              <sphereGeometry args={[radius, 32, 32]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.18}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.BackSide}
              />
            </mesh>
          )}

          {hasRings && inFrustum && (
            <mesh rotation={[0.4, 0, 0]}>
              <ringGeometry args={[radius * 1.5, radius * 2.5, 32]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.55}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {inFrustum && (
          <Html
            position={[0, radius + 1.8, 0]}
            center
            distanceFactor={14}
            style={{
              pointerEvents: 'none',
              opacity: hovered ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}
          >
            <div
              style={{
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '11px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#ffffff',
                background: 'rgba(0, 0, 0, 0.65)',
                border: `1px solid ${color}`,
                borderRadius: '3px',
                padding: '4px 10px',
                whiteSpace: 'nowrap',
                boxShadow: `0 0 12px ${color}44`,
              }}
            >
              {label}
            </div>
          </Html>
        )}
      </group>
    </group>
  )
}
