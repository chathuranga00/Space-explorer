import { useSpaceStore } from '../../store/spaceStore'

export default function WormholeOverlay() {
  const { isWormholing, wormholePlanetName, wormholeProgress } = useSpaceStore()

  if (!isWormholing) return null

  const phase2Start = 0.25
  const phase2End = 0.75

  const vignetteOpacity =
    wormholeProgress < phase2Start
      ? 0
      : wormholeProgress < phase2End
        ? Math.sin(((wormholeProgress - phase2Start) / (phase2End - phase2Start)) * Math.PI) * 0.85
        : Math.max(0, 0.85 - (wormholeProgress - phase2End) * 4)

  let nameOpacity = 0
  if (wormholeProgress >= phase2Start + 0.05 && wormholeProgress <= phase2End) {
    const fadeIn = Math.min(1, (wormholeProgress - phase2Start - 0.05) * 5)
    const fadeOut = Math.min(1, (phase2End - wormholeProgress) * 5)
    nameOpacity = fadeIn * fadeOut
  }

  const flashOpacity =
    wormholeProgress > 0.74 && wormholeProgress < 0.82
      ? 1 - Math.abs(wormholeProgress - 0.78) / 0.04
      : 0

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 90,
          background: `radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,${vignetteOpacity}) 100%)`,
          transition: 'background 0.1s linear',
        }}
      />

      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 91,
          opacity: nameOpacity,
        }}
      >
        <h1
          style={{
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: 'clamp(2rem, 6vw, 4rem)',
            fontWeight: 700,
            color: '#7DD3FC',
            textShadow: '0 0 40px rgba(125, 211, 252, 0.9), 0 0 80px rgba(6, 182, 212, 0.5)',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            margin: 0,
          }}
        >
          {wormholePlanetName}
        </h1>
      </div>

      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: '#ffffff',
          opacity: flashOpacity * 0.6,
          pointerEvents: 'none',
          zIndex: 92,
        }}
      />
    </>
  )
}
