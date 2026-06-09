import { useCallback, useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import Sun from '../components/space/Sun'
import Planet from '../components/space/Planet'
import Spaceship from '../components/space/Spaceship'
import Wormhole from '../components/space/Wormhole'
import SpaceHUD from '../components/ui/SpaceHUD'
import PlanetPanel from '../components/ui/PlanetPanel'
import WormholeOverlay from '../components/ui/WormholeOverlay'
import AIRobot from '../components/ui/AIRobot'
import Badges from '../components/ui/Badges'
import Minimap from '../components/ui/Minimap'
import EasterEggModal from '../components/ui/EasterEggModal'
import EasterEggs from '../components/space/EasterEggs'
import StarField from '../components/space/StarField'
import GalaxyParticles from '../components/space/GalaxyParticles'
import VirtualJoystick from '../components/ui/VirtualJoystick'
import AsteroidBelt from '../components/space/AsteroidBelt'
import PerfStats from '../components/space/PerfStats'
import { useQualityStore } from '../store/qualityStore'
import { GALAXY_PLANETS, getPlanetWorldPosition } from '../data/galaxyPlanets'
import { useSpaceStore } from '../store/spaceStore'
import type { PlanetSection } from '../components/space/Planet'

function CameraPositionBridge({
  cameraPosRef,
}: {
  cameraPosRef: { current: [number, number, number] }
}) {
  const { camera } = useThree()
  useFrame(() => {
    cameraPosRef.current = [camera.position.x, camera.position.y, camera.position.z]
  })
  return null
}

function PlanetPositionBridge({
  positionsRef,
}: {
  positionsRef: { current: Partial<Record<PlanetSection, [number, number, number]>> }
}) {
  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime()
    GALAXY_PLANETS.forEach((planet) => {
      const pos = getPlanetWorldPosition(planet, elapsed)
      positionsRef.current[planet.section] = [pos.x, pos.y, pos.z]
    })
  })
  return null
}

export default function GalaxyScene() {
  const [activePanel, setActivePanel] = useState<PlanetSection | null>(null)
  const cameraPosRef = useRef<[number, number, number]>([0, 55, 110])
  const planetPositionsRef = useRef<Partial<Record<PlanetSection, [number, number, number]>>>({})

  const { startWormhole, panelToOpen, clearPanelToOpen, isWormholing } = useSpaceStore()
  const isMobile = useQualityStore((s) => s.isMobile)
  const isTouch = useQualityStore((s) => s.isTouch)

  useEffect(() => {
    if (panelToOpen) {
      setActivePanel(panelToOpen)
      clearPanelToOpen()
    }
  }, [panelToOpen, clearPanelToOpen])

  const handlePlanetClick = useCallback(
    (section: PlanetSection, worldPosition: [number, number, number]) => {
      if (isWormholing) return
      const planet = GALAXY_PLANETS.find((p) => p.section === section)
      if (!planet) return

      startWormhole(section, worldPosition, planet.label, planet.radius, cameraPosRef.current)
    },
    [isWormholing, startWormhole],
  )

  const handleNavigateToPlanet = useCallback(
    (section: PlanetSection) => {
      if (isWormholing) return
      const planet = GALAXY_PLANETS.find((p) => p.section === section)
      const worldPos = planetPositionsRef.current[section]
      if (!planet || !worldPos) return
      startWormhole(section, worldPos, planet.label, planet.radius, cameraPosRef.current)
    },
    [isWormholing, startWormhole],
  )

  const handleOpenPanel = useCallback((section: PlanetSection) => {
    setActivePanel(section)
  }, [])

  return (
    <div className="relative h-screen w-full">
      <Canvas
        camera={{ position: [0, 55, 110], fov: 50 }}
        dpr={isMobile ? 1 : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2)}
        gl={{ antialias: !isMobile, alpha: false, powerPreference: isMobile ? 'low-power' : 'high-performance' }}
        style={{ background: '#000000', touchAction: 'none' }}
      >
        <CameraPositionBridge cameraPosRef={cameraPosRef} />
        <PlanetPositionBridge positionsRef={planetPositionsRef} />
        <color attach="background" args={['#000000']} />
        <ambientLight intensity={0.12} />
        <directionalLight position={[10, 20, 10]} intensity={0.6} />
        <PerfStats />
        <StarField />
        <GalaxyParticles />
        <AsteroidBelt />
        <Sun />

        {GALAXY_PLANETS.map((planet) => (
          <Planet
            key={planet.section}
            position={planet.position}
            radius={planet.radius}
            orbitRadius={planet.orbitRadius}
            orbitSpeed={planet.orbitSpeed}
            color={planet.color}
            emissiveColor={planet.emissiveColor}
            hasRings={planet.hasRings}
            hasAtmosphere={planet.hasAtmosphere}
            label={planet.label}
            section={planet.section}
            onClick={(worldPos) => handlePlanetClick(planet.section, worldPos)}
          />
        ))}

        <Spaceship />
        <Wormhole />
        <EasterEggs />
      </Canvas>

      <WormholeOverlay />

      {!isWormholing && <SpaceHUD />}
      {!isWormholing && <Minimap planetPositionsRef={planetPositionsRef} />}
      {!isWormholing && <VirtualJoystick />}
      <Badges />

      <AIRobot onNavigateToPlanet={handleNavigateToPlanet} onOpenPanel={handleOpenPanel} />

      <EasterEggModal />

      <PlanetPanel
        section={activePanel}
        isOpen={activePanel !== null && !isWormholing}
        onClose={() => setActivePanel(null)}
      />

      {!isWormholing && !isTouch && (
        <div
          style={{
            position: 'fixed',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: 'rgba(148, 163, 184, 0.8)',
            zIndex: 40,
            pointerEvents: 'none',
            textAlign: 'center',
          }}
        >
          W/↑ forward · S/↓ reverse · A/D turn · Hold click + drag to look · Explore the edges for secrets
        </div>
      )}

      <Link
        to="/"
        className="absolute top-6 left-6 z-50 rounded-full border border-white/20 px-6 py-2 text-xs tracking-widest uppercase transition hover:border-white/60 hover:bg-white/5"
      >
        ← Back to Landing
      </Link>
    </div>
  )
}
