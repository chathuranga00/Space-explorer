import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  GALAXY_PLANETS,
  getPlanetWorldPosition,
  PROXIMITY_RADIUS,
} from '../../data/galaxyPlanets'
import { useSpaceStore } from '../../store/spaceStore'
import { useControlStore } from '../../store/controlStore'
import { useQualityStore } from '../../store/qualityStore'

const MOVE_THRESHOLD = 0.15
const LOOK_JOY_SPEED = 1.8
const CAMERA_OFFSET = new THREE.Vector3(0, -0.8, -3)
const MOVE_SPEED = 28
const REVERSE_SPEED = 14
const YAW_SPEED = 1.2
const MOUSE_SENSITIVITY = 0.002
const VELOCITY_DAMPING = 0.92

interface EngineParticle {
  life: number
  maxLife: number
  speed: number
  offset: THREE.Vector3
}

interface SpaceshipProps {
  onControlsReady?: (canvas: HTMLCanvasElement) => void
}

export default function Spaceship({ onControlsReady }: SpaceshipProps) {
  const { camera, gl } = useThree()
  const engineParticleCount = useQualityStore((s) => s.engineParticleCount)
  const isTouch = useQualityStore((s) => s.isTouch)
  const { moveX, moveY, lookX, lookY } = useControlStore()
  const shipRef = useRef<THREE.Group>(null)
  const particlesRef = useRef<THREE.Points>(null)

  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  })

  const velocityRef = useRef(new THREE.Vector3())
  const yawRef = useRef(0)
  const pitchRef = useRef(-0.15)
  const mouseRef = useRef({ x: 0, y: 0, active: false })

  const tempVec = useMemo(() => new THREE.Vector3(), [])
  const tempDir = useMemo(() => new THREE.Vector3(), [])
  const planetPos = useMemo(() => new THREE.Vector3(), [])

  const engineParticles = useMemo<EngineParticle[]>(() => {
    return Array.from({ length: engineParticleCount }, () => ({
      life: Math.random(),
      maxLife: 0.4 + Math.random() * 0.6,
      speed: 0.1 + Math.random() * 0.2,
      offset: new THREE.Vector3(
        (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.15,
        0,
      ),
    }))
  }, [engineParticleCount])

  const particleGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(engineParticleCount * 3)
    const colors = new Float32Array(engineParticleCount * 3)

    const bright = new THREE.Color('#3B82F6')

    for (let i = 0; i < engineParticleCount; i++) {
      colors[i * 3] = bright.r
      colors[i * 3 + 1] = bright.g
      colors[i * 3 + 2] = bright.b
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geometry
  }, [engineParticleCount])

  const {
    targetSection,
    isWormholing,
    setCurrentSection,
    setIsApproaching,
    setShipPosition,
    setNearestPlanet,
    visitPlanet,
    setIsLanding,
  } = useSpaceStore()

  useEffect(() => {
    const canvas = gl.domElement
    onControlsReady?.(canvas)

    const setKey = (code: string, value: boolean) => {
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = value
          break
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = value
          break
        case 'KeyA':
          keysRef.current.left = value
          break
        case 'KeyD':
          keysRef.current.right = value
          break
      }
    }

    const onKeyDown = (e: KeyboardEvent) => setKey(e.code, true)
    const onKeyUp = (e: KeyboardEvent) => setKey(e.code, false)

    const touchOnly = 'ontouchstart' in window

    const onMouseDown = () => {
      if (touchOnly) return
      mouseRef.current.active = true
    }

    const onMouseUp = () => {
      mouseRef.current.active = false
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!mouseRef.current.active || touchOnly) return
      yawRef.current -= e.movementX * MOUSE_SENSITIVITY
      pitchRef.current -= e.movementY * MOUSE_SENSITIVITY
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current, -1.2, 1.2)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    if (!touchOnly) {
      canvas.addEventListener('mousedown', onMouseDown)
      window.addEventListener('mouseup', onMouseUp)
      window.addEventListener('mousemove', onMouseMove)
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      canvas.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [gl, onControlsReady])

  useFrame((state, delta) => {
    if (isWormholing) return

    let forward = keysRef.current.forward
    let backward = keysRef.current.backward
    let left = keysRef.current.left
    let right = keysRef.current.right

    if (isTouch) {
      forward = moveY > MOVE_THRESHOLD
      backward = moveY < -MOVE_THRESHOLD
      left = moveX < -MOVE_THRESHOLD
      right = moveX > MOVE_THRESHOLD

      if (Math.abs(lookX) > 0.05 || Math.abs(lookY) > 0.05) {
        yawRef.current -= lookX * LOOK_JOY_SPEED * delta
        pitchRef.current -= lookY * LOOK_JOY_SPEED * delta
        pitchRef.current = THREE.MathUtils.clamp(pitchRef.current, -1.2, 1.2)
      }
    }

    const elapsed = state.clock.getElapsedTime()

    if (left) yawRef.current += YAW_SPEED * delta
    if (right) yawRef.current -= YAW_SPEED * delta

    camera.rotation.order = 'YXZ'
    camera.rotation.y = yawRef.current
    camera.rotation.x = pitchRef.current

    const targetPlanet = GALAXY_PLANETS.find((p) => p.section === targetSection)
    if (targetPlanet) {
      getPlanetWorldPosition(targetPlanet, elapsed, planetPos)
    }

    if (forward && targetPlanet) {
      tempDir.copy(planetPos).sub(camera.position).normalize()
      velocityRef.current.add(tempDir.multiplyScalar(MOVE_SPEED * delta))
    } else if (forward) {
      camera.getWorldDirection(tempDir)
      velocityRef.current.add(tempDir.multiplyScalar(MOVE_SPEED * delta))
    }

    if (backward) {
      if (targetPlanet) {
        tempDir.copy(planetPos).sub(camera.position).normalize()
        velocityRef.current.add(tempDir.multiplyScalar(-REVERSE_SPEED * delta))
      } else {
        camera.getWorldDirection(tempDir)
        velocityRef.current.add(tempDir.multiplyScalar(-REVERSE_SPEED * delta))
      }
    }

    velocityRef.current.multiplyScalar(VELOCITY_DAMPING)
    camera.position.add(velocityRef.current.clone().multiplyScalar(delta))

    setShipPosition(
      Math.round(camera.position.x),
      Math.round(camera.position.y),
      Math.round(camera.position.z),
    )

    if (shipRef.current) {
      tempVec.copy(CAMERA_OFFSET).applyQuaternion(camera.quaternion)
      shipRef.current.position.copy(camera.position).add(tempVec)
      shipRef.current.quaternion.copy(camera.quaternion)
    }

    if (particlesRef.current && shipRef.current) {
      const positions = particlesRef.current.geometry.attributes.position
      const colors = particlesRef.current.geometry.attributes.color
      const posArr = positions.array as Float32Array
      const colArr = colors.array as Float32Array

      const engineWorld = tempVec.set(0, 0, 0.9)
      engineWorld.applyQuaternion(shipRef.current.quaternion)
      engineWorld.add(shipRef.current.position)

      const backward = tempDir.set(0, 0, 1).applyQuaternion(shipRef.current.quaternion)

      engineParticles.forEach((particle, i) => {
        particle.life += delta
        if (particle.life >= particle.maxLife) {
          particle.life = 0
          particle.maxLife = 0.4 + Math.random() * 0.6
          particle.speed = 0.1 + Math.random() * 0.2
        }

        const t = particle.life / particle.maxLife
        const localOffset = particle.offset.clone()
        localOffset.applyQuaternion(shipRef.current!.quaternion)

        const trail = backward.clone().multiplyScalar(t * particle.speed * 8)
        const px = engineWorld.x + localOffset.x + trail.x
        const py = engineWorld.y + localOffset.y + trail.y
        const pz = engineWorld.z + localOffset.z + trail.z

        posArr[i * 3] = px
        posArr[i * 3 + 1] = py
        posArr[i * 3 + 2] = pz

        const alpha = 1 - t
        colArr[i * 3] = 0.23 + alpha * 0.9
        colArr[i * 3 + 1] = 0.51 + alpha * 0.35
        colArr[i * 3 + 2] = 0.96 * alpha + 0.05
      })

      positions.needsUpdate = true
      colors.needsUpdate = true
    }

    let closest: { name: string; section: string; distance: number } | null = null
    let approachingSection: string | null = null
    let landing = false

    for (const planet of GALAXY_PLANETS) {
      getPlanetWorldPosition(planet, elapsed, planetPos)
      const dist = camera.position.distanceTo(planetPos)

      if (!closest || dist < closest.distance) {
        closest = { name: planet.label, section: planet.section, distance: dist }
      }

      if (dist <= PROXIMITY_RADIUS) {
        approachingSection = planet.section
        landing = dist <= planet.radius + 2
        visitPlanet(planet.section)
      }
    }

    if (closest) {
      setNearestPlanet({
        name: closest.name,
        section: closest.section as typeof targetSection,
        distance: Math.round(closest.distance),
      })
    }

    if (approachingSection) {
      setCurrentSection(approachingSection)
      setIsApproaching(true)
      setIsLanding(landing)
    } else {
      setIsApproaching(false)
      setIsLanding(false)
    }
  })

  return (
    <group ref={shipRef} visible={!isWormholing}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0, -0.35]}>
          <coneGeometry args={[0.28, 1.1, 8]} />
          <meshStandardMaterial
            color="#C0C0C0"
            metalness={0.85}
            roughness={0.25}
            emissive="#1D4ED8"
            emissiveIntensity={0.08}
          />
        </mesh>

        <mesh position={[-0.55, 0, 0.1]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.7, 0.04, 0.35]} />
          <meshStandardMaterial color="#C0C0C0" metalness={0.9} roughness={0.2} />
        </mesh>

        <mesh position={[0.55, 0, 0.1]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.7, 0.04, 0.35]} />
          <meshStandardMaterial color="#C0C0C0" metalness={0.9} roughness={0.2} />
        </mesh>

        <mesh position={[0, -0.08, 0.55]}>
          <boxGeometry args={[0.35, 0.12, 0.25]} />
          <meshStandardMaterial
            color="#94A3B8"
            metalness={0.7}
            roughness={0.35}
            emissive="#1D4ED8"
            emissiveIntensity={0.25}
          />
        </mesh>

        <mesh position={[0, 0, 0.75]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshBasicMaterial color="#1D4ED8" transparent opacity={0.9} />
        </mesh>
      </group>

      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          size={0.18}
          vertexColors
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  )
}
