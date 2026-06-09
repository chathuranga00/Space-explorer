import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, ChromaticAberration } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useSpaceStore } from '../../store/spaceStore'
import { useQualityStore } from '../../store/qualityStore'

const DURATION = 4
const STREAK_COUNT = 200
const ORBIT_DISTANCE = 12

function lerpColor(t: number): THREE.Color {
  const color = new THREE.Color()
  if (t < 0.5) {
    color.set('#06B6D4').lerp(new THREE.Color('#A855F7'), t * 2)
  } else {
    color.set('#A855F7').lerp(new THREE.Color('#FFFFFF'), (t - 0.5) * 2)
  }
  return color
}

function WormholePostFX() {
  const enablePostProcessing = useQualityStore((s) => s.enablePostProcessing)
  const wormholeProgress = useSpaceStore((s) => s.wormholeProgress)

  if (!enablePostProcessing) return null
  const phase2Start = 0.25
  const phase2End = 0.75

  const aber =
    wormholeProgress > phase2Start && wormholeProgress < phase2End
      ? Math.sin(((wormholeProgress - phase2Start) / (phase2End - phase2Start)) * Math.PI) * 0.006
      : 0

  return (
    <EffectComposer>
      <ChromaticAberration offset={new THREE.Vector2(aber, aber)} />
    </EffectComposer>
  )
}

export default function Wormhole() {
  const { camera } = useThree()
  const ringRef = useRef<THREE.Mesh>(null)
  const tunnelRef = useRef<THREE.Mesh>(null)
  const streaksRef = useRef<THREE.LineSegments>(null)
  const flashRef = useRef<THREE.PointLight>(null)

  const progressRef = useRef(0)

  const {
    isWormholing,
    wormholeTarget,
    wormholeStart,
    wormholePlanetRadius,
    setWormholeProgress,
    completeWormhole,
    setShipPosition,
  } = useSpaceStore()

  const startVec = useMemo(() => new THREE.Vector3(), [])
  const targetVec = useMemo(() => new THREE.Vector3(), [])
  const arrivalVec = useMemo(() => new THREE.Vector3(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])

  const { curve, tubeGeometry, streakGeometry, streakSeeds } = useMemo(() => {
    const seeds = Array.from({ length: STREAK_COUNT }, () => ({
      t: Math.random(),
      angle: Math.random() * Math.PI * 2,
      radius: Math.random() * 1.6,
      speed: 0.5 + Math.random() * 1.5,
    }))

    const placeholderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 10, 50),
      new THREE.Vector3(0, 0, 100),
    ])

    const tube = new THREE.TubeGeometry(placeholderCurve, 128, 2.2, 12, false)
    const streakPositions = new Float32Array(STREAK_COUNT * 6)
    const streakGeo = new THREE.BufferGeometry()
    streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3))

    return {
      curve: placeholderCurve,
      tubeGeometry: tube,
      streakGeometry: streakGeo,
      streakSeeds: seeds,
    }
  }, [])

  const rebuildTunnel = (start: THREE.Vector3, end: THREE.Vector3) => {
    const mid = start.clone().lerp(end, 0.5)
    mid.y += start.distanceTo(end) * 0.15
    mid.y += 20

    curve.points = [start.clone(), mid, end.clone()]
    curve.updateArcLengths()

    tunnelRef.current?.geometry.dispose()
    if (tunnelRef.current) {
      tunnelRef.current.geometry = new THREE.TubeGeometry(curve, 128, 2.2, 12, false)
    }
  }

  useEffect(() => {
    if (!isWormholing || !wormholeStart || !wormholeTarget) return

    progressRef.current = 0
    startVec.set(...wormholeStart)
    targetVec.set(...wormholeTarget)

    const approachDir = startVec.clone().sub(targetVec).normalize()
    arrivalVec.copy(targetVec).add(approachDir.multiplyScalar(ORBIT_DISTANCE + wormholePlanetRadius))

    rebuildTunnel(startVec, targetVec)

    if (ringRef.current) {
      ringRef.current.position.copy(targetVec)
      ringRef.current.scale.setScalar(0.001)
    }
  }, [isWormholing, wormholeStart, wormholeTarget, startVec, targetVec, arrivalVec, curve])

  useFrame((_, delta) => {
    if (!isWormholing || !wormholeTarget || !wormholeStart) return

    progressRef.current = Math.min(1, progressRef.current + delta / DURATION)
    const t = progressRef.current
    setWormholeProgress(t)

    const phase1End = 0.25
    const phase2End = 0.75

    // Phase 1 — ring opens at target
    if (ringRef.current) {
      ringRef.current.position.copy(targetVec)
      if (t < phase1End) {
        const p = t / phase1End
        const scale = THREE.MathUtils.lerp(0.001, 3, p)
        ringRef.current.scale.setScalar(scale)
        const color = lerpColor(p)
        const mat = ringRef.current.material as THREE.MeshStandardMaterial
        mat.emissive.copy(color)
        mat.color.copy(color)
        mat.emissiveIntensity = 1.5 + p
      } else if (t < phase2End) {
        ringRef.current.scale.setScalar(3)
      } else {
        const collapse = (t - phase2End) / (1 - phase2End)
        ringRef.current.scale.setScalar(THREE.MathUtils.lerp(3, 0.001, collapse))
      }
    }

    // Phase 2 — travel through tunnel
    if (tunnelRef.current) {
      const mat = tunnelRef.current.material as THREE.MeshBasicMaterial
      if (t >= phase1End && t < phase2End + 0.1) {
        mat.opacity = Math.min(0.35, (t - phase1End) * 4)
      } else if (t >= phase2End) {
        mat.opacity = THREE.MathUtils.lerp(0.35, 0, (t - phase2End) / 0.15)
      }
    }

    if (streaksRef.current && t >= phase1End && t <= phase2End + 0.1) {
      const positions = streaksRef.current.geometry.attributes.position.array as Float32Array
      const travelT = THREE.MathUtils.clamp((t - phase1End) / (phase2End - phase1End), 0, 1)

      streakSeeds.forEach((seed, i) => {
        const streakT = (seed.t + travelT * seed.speed * 0.3) % 1
        const point = curve.getPointAt(streakT)
        const tangent = curve.getTangentAt(streakT)
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
        const binormal = new THREE.Vector3().crossVectors(tangent, normal)

        const offset = normal
          .clone()
          .multiplyScalar(Math.cos(seed.angle) * seed.radius)
          .add(binormal.clone().multiplyScalar(Math.sin(seed.angle) * seed.radius))

        const tail = tangent.clone().multiplyScalar(-1.5 - seed.speed)
        const head = point.clone().add(offset)
        const end = head.clone().add(tail)

        const i6 = i * 6
        positions[i6] = head.x
        positions[i6 + 1] = head.y
        positions[i6 + 2] = head.z
        positions[i6 + 3] = end.x
        positions[i6 + 4] = end.y
        positions[i6 + 5] = end.z
      })

      streaksRef.current.geometry.attributes.position.needsUpdate = true
    }

    // Camera path
    if (t < phase1End) {
      camera.position.copy(startVec)
      camera.lookAt(targetVec)
    } else if (t < phase2End) {
      const travelT = (t - phase1End) / (phase2End - phase1End)
      const point = curve.getPointAt(travelT)
      const lookAhead = curve.getPointAt(Math.min(travelT + 0.04, 1))
      camera.position.copy(point)
      camera.lookAt(lookAhead)

    } else {
      const arriveT = (t - phase2End) / (1 - phase2End)
      const eased = 1 - Math.pow(1 - arriveT, 3)
      camera.position.lerpVectors(curve.getPointAt(1), arrivalVec, eased)
      lookTarget.copy(targetVec)
      camera.lookAt(lookTarget)

    }

    if (flashRef.current) {
      if (t > phase2End && t < phase2End + 0.08) {
        flashRef.current.intensity = 8
      } else if (t >= phase2End + 0.08) {
        flashRef.current.intensity = THREE.MathUtils.lerp(flashRef.current.intensity, 0, 0.15)
      } else {
        flashRef.current.intensity = 0
      }
    }

    setShipPosition(
      Math.round(camera.position.x),
      Math.round(camera.position.y),
      Math.round(camera.position.z),
    )

    if (t >= 1) {
      completeWormhole()
    }
  })

  if (!isWormholing || !wormholeTarget) return null

  return (
    <>
      <group>
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.5, 0.18, 16, 64]} />
          <meshStandardMaterial
            color="#06B6D4"
            emissive="#06B6D4"
            emissiveIntensity={2}
            transparent
            opacity={0.9}
            toneMapped={false}
          />
        </mesh>

        <mesh ref={tunnelRef} geometry={tubeGeometry}>
          <meshBasicMaterial
            color="#7DD3FC"
            transparent
            opacity={0}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <lineSegments ref={streaksRef} geometry={streakGeometry}>
          <lineBasicMaterial
            color="#FFFFFF"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>

        <pointLight ref={flashRef} color="#FFFFFF" intensity={0} distance={80} decay={2} />
      </group>

      <WormholePostFX />
    </>
  )
}
