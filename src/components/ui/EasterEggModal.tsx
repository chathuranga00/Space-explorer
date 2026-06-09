import { type CSSProperties, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSpaceStore } from '../../store/spaceStore'

const paragraphStyle: CSSProperties = {
  margin: '0 0 12px',
  fontFamily: '"Courier New", Courier, monospace',
  fontSize: '13px',
  lineHeight: 1.6,
  color: '#94a3b8',
}

const linkStyle: CSSProperties = {
  display: 'inline-block',
  marginTop: '8px',
  padding: '10px 20px',
  fontFamily: '"Courier New", Courier, monospace',
  fontSize: '12px',
  color: '#06B6D4',
  background: 'rgba(6, 182, 212, 0.1)',
  border: '1px solid rgba(6, 182, 212, 0.4)',
  borderRadius: '4px',
  textDecoration: 'none',
}

const EASTER_EGG_CONTENT: Record<string, { title: string; body: ReactNode }> = {
  'black-hole': {
    title: 'Secret Project — Event Horizon',
    body: (
      <>
        <p style={paragraphStyle}>
          <strong>Cosmic Drift</strong> — an experimental WebGL particle sandbox where gravity
          wells bend star fields in real time. Built as a late-night shader experiment that
          accidentally became my favorite side project.
        </p>
        <p style={paragraphStyle}>
          Fun fact: the accretion disk shader was prototyped in under 2 hours using nothing but
          simplex noise and too much coffee.
        </p>
      </>
    ),
  },
  satellite: {
    title: 'Lost Satellite — Resume Transmission',
    body: (
      <>
        <p style={paragraphStyle}>
          Signal recovered! Download my resume to see the full mission log — experience,
          education, and tech stack in one document.
        </p>
        <a href="/resume.pdf" download style={linkStyle}>
          ⬇ Download Resume (PDF)
        </a>
      </>
    ),
  },
  artifact: {
    title: 'Alien Artifact — Decoded',
    body: (
      <ul style={{ ...paragraphStyle, paddingLeft: '18px', margin: 0 }}>
        <li>I once debugged a production issue at 3 AM using only console.log and sheer willpower.</li>
        <li>My first &quot;hello world&quot; was in Java — I printed it 47 times by accident.</li>
        <li>I name all my Three.js meshes. The sun is called &quot;Steve.&quot;</li>
        <li>I can type faster when lo-fi beats are playing. Science hasn&apos;t proven this yet.</li>
        <li>Dream project: a fully explorable MMO portfolio where recruiters fight boss battles.</li>
      </ul>
    ),
  },
}

export default function EasterEggModal() {
  const { activeEasterEgg, setActiveEasterEgg } = useSpaceStore()
  const content = activeEasterEgg ? EASTER_EGG_CONTENT[activeEasterEgg] : null

  return (
    <AnimatePresence>
      {activeEasterEgg && content && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 105,
            background: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
          onClick={() => setActiveEasterEgg(null)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '480px',
              width: '100%',
              padding: '28px',
              background: 'rgba(2, 6, 23, 0.95)',
              border: '1px solid rgba(168, 85, 247, 0.5)',
              borderRadius: '12px',
              boxShadow: '0 0 40px rgba(168, 85, 247, 0.2)',
            }}
          >
            <h2
              style={{
                margin: '0 0 16px',
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '18px',
                color: '#c084fc',
                textShadow: '0 0 20px rgba(192, 132, 252, 0.5)',
              }}
            >
              {content.title}
            </h2>
            {content.body}
            <button
              type="button"
              onClick={() => setActiveEasterEgg(null)}
              style={{
                marginTop: '16px',
                padding: '8px 16px',
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '11px',
                color: '#7DD3FC',
                background: 'transparent',
                border: '1px solid rgba(125, 211, 252, 0.3)',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
