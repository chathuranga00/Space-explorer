import type { CSSProperties } from 'react'
import { GALAXY_PLANETS } from '../../data/galaxyPlanets'
import { useSpaceStore } from '../../store/spaceStore'
import { useQualityStore } from '../../store/qualityStore'
import type { PlanetSection } from '../space/Planet'

export default function SpaceHUD() {
  const isMobile = useQualityStore((s) => s.isMobile)
  const {
    shipPosition,
    nearestPlanet,
    targetSection,
    setTargetSection,
    currentSection,
    isApproaching,
    missionProgress,
    visitedPlanets,
  } = useSpaceStore()

  const currentIndex = GALAXY_PLANETS.findIndex((p) => p.section === targetSection)

  const cycleTarget = (direction: -1 | 1) => {
    const next =
      (currentIndex + direction + GALAXY_PLANETS.length) % GALAXY_PLANETS.length
    setTargetSection(GALAXY_PLANETS[next].section)
  }

  if (isMobile) {
    return (
      <>
        <div
          style={{
            position: 'fixed',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            color: '#fbbf24',
            background: 'rgba(0, 0, 0, 0.75)',
            border: '1px solid rgba(251, 191, 36, 0.35)',
            borderRadius: '6px',
            padding: '8px 16px',
            backdropFilter: 'blur(8px)',
            zIndex: 50,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {nearestPlanet ? `Nearest: ${nearestPlanet.name}` : 'Scanning...'}
        </div>

        {isApproaching && currentSection && (
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontFamily: '"Courier New", Courier, monospace',
              textAlign: 'center',
              zIndex: 50,
              pointerEvents: 'none',
            }}
          >
            <p style={{ margin: 0, fontSize: '12px', color: '#00ffff', letterSpacing: '0.15em' }}>
              APPROACHING
            </p>
            <p style={{ margin: '6px 0 0', fontSize: '18px', fontWeight: 700, color: '#fff' }}>
              {GALAXY_PLANETS.find((p) => p.section === currentSection)?.label}
            </p>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: '16px',
          right: '16px',
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '11px',
          color: '#00ffff',
          background: 'rgba(0, 0, 0, 0.75)',
          border: '1px solid rgba(0, 255, 255, 0.35)',
          borderRadius: '6px',
          padding: '12px 16px',
          minWidth: '220px',
          backdropFilter: 'blur(8px)',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      >
        <p style={{ margin: '0 0 8px', letterSpacing: '0.15em', color: '#94a3b8' }}>
          NAVIGATION HUD
        </p>
        <p style={{ margin: '4px 0', color: '#e2e8f0' }}>
          X: {shipPosition.x} &nbsp; Y: {shipPosition.y} &nbsp; Z: {shipPosition.z}
        </p>
        {nearestPlanet && (
          <p style={{ margin: '4px 0', color: '#fbbf24' }}>
            Nearest: {nearestPlanet.name} — {nearestPlanet.distance}u
          </p>
        )}
        <p style={{ margin: '4px 0', color: '#60a5fa' }}>
          Target: {GALAXY_PLANETS.find((p) => p.section === targetSection)?.label}
        </p>
        <p style={{ margin: '8px 0 0', color: '#34d399' }}>
          Mission: {missionProgress}% ({visitedPlanets.size}/5)
        </p>
      </div>

      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 50,
        }}
      >
        <button
          type="button"
          onClick={() => cycleTarget(-1)}
          style={navButtonStyle}
          aria-label="Previous planet"
        >
          ◀
        </button>

        <div style={planetNavStyle}>
          {GALAXY_PLANETS.map((planet) => (
            <button
              key={planet.section}
              type="button"
              onClick={() => setTargetSection(planet.section as PlanetSection)}
              style={{
                ...planetDotStyle,
                borderColor: planet.color,
                background:
                  targetSection === planet.section
                    ? `${planet.color}33`
                    : 'rgba(0,0,0,0.5)',
                boxShadow:
                  targetSection === planet.section ? `0 0 10px ${planet.color}` : 'none',
              }}
              title={planet.label}
            >
              {planet.label[0]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => cycleTarget(1)}
          style={navButtonStyle}
          aria-label="Next planet"
        >
          ▶
        </button>
      </div>

      {isApproaching && currentSection && (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontFamily: '"Courier New", Courier, monospace',
            textAlign: 'center',
            zIndex: 50,
            pointerEvents: 'none',
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '13px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#00ffff',
            }}
          >
            Approaching
          </p>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: '22px',
              fontWeight: 700,
              color: '#ffffff',
              textShadow: '0 0 20px rgba(0, 255, 255, 0.5)',
            }}
          >
            {GALAXY_PLANETS.find((p) => p.section === currentSection)?.label}
          </p>
          <p style={{ margin: '8px 0 0', fontSize: '10px', color: '#94a3b8' }}>
            Press W to move closer · Click planet to land
          </p>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.65; }
        }
      `}</style>
    </>
  )
}

const navButtonStyle: CSSProperties = {
  fontFamily: '"Courier New", Courier, monospace',
  fontSize: '16px',
  color: '#00ffff',
  background: 'rgba(0, 0, 0, 0.75)',
  border: '1px solid rgba(0, 255, 255, 0.4)',
  borderRadius: '50%',
  width: '40px',
  height: '40px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const planetNavStyle: CSSProperties = {
  display: 'flex',
  gap: '8px',
  padding: '8px 12px',
  background: 'rgba(0, 0, 0, 0.75)',
  border: '1px solid rgba(0, 255, 255, 0.25)',
  borderRadius: '8px',
  backdropFilter: 'blur(8px)',
}

const planetDotStyle: CSSProperties = {
  fontFamily: '"Courier New", Courier, monospace',
  fontSize: '10px',
  fontWeight: 700,
  color: '#ffffff',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  border: '1px solid',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}
