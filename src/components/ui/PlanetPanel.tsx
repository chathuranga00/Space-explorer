import {
  useEffect,
  useState,
  useCallback,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { portfolioData } from '../../data/portfolio'
import type { PlanetSection } from '../space/Planet'
import { textureManager, TEXTURE_URLS } from '../../utils/textures'

export interface PlanetPanelProps {
  section: PlanetSection | null
  isOpen: boolean
  onClose: () => void
}

const SKILL_CATEGORIES: Record<string, string[]> = {
  Frontend: ['React', 'Three.js', 'JavaScript', 'TypeScript'],
  Backend: ['Node.js', 'Firebase', 'Supabase', 'Python', 'Java'],
  Tools: ['Git'],
}

const SKILL_ICONS: Record<string, string> = {
  React: '⚛️',
  'Three.js': '🌐',
  JavaScript: '🟨',
  TypeScript: '🔷',
  'Node.js': '🟢',
  Firebase: '🔥',
  Supabase: '⚡',
  Python: '🐍',
  Java: '☕',
  Git: '🔀',
}

const TAG_COLORS: Record<string, string> = {
  React: '#61DAFB',
  'Three.js': '#049EF4',
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  'Node.js': '#68A063',
  Firebase: '#FFCA28',
  Supabase: '#3ECF8E',
  Python: '#3776AB',
  Java: '#ED8B00',
  GSAP: '#88CE02',
  'Tailwind CSS': '#38BDF8',
  WebGL: '#FF6B6B',
}

interface Particle {
  id: number
  x: number
  y: number
  color: string
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close panel"
      style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        border: '1px solid rgba(0, 255, 255, 0.4)',
        background: 'rgba(0, 0, 0, 0.5)',
        color: '#7DD3FC',
        fontSize: '18px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'box-shadow 0.2s, background 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 0 16px rgba(0, 255, 255, 0.5)'
        e.currentTarget.style.background = 'rgba(0, 60, 80, 0.6)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)'
      }}
    >
      ✕
    </button>
  )
}

function AboutPanel() {
  const stats = [
    { label: 'Projects', value: portfolioData.projects.length },
    { label: 'Skills', value: portfolioData.skills.length },
    { label: 'Experience', value: `${portfolioData.experience.length}+ roles` },
    { label: 'Mission', value: 'Active' },
  ]

  return (
    <div className="about-panel-content">
      <header style={{ marginBottom: '32px' }}>
        <h1
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 700,
            color: '#7DD3FC',
            margin: '0 0 8px',
            textShadow: '0 0 24px rgba(125, 211, 252, 0.6)',
          }}
        >
          {portfolioData.name}
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '15px', margin: '0 0 16px', letterSpacing: '0.05em' }}>
          {portfolioData.title}
        </p>
        <p style={{ color: '#cbd5e1', lineHeight: 1.7, maxWidth: '720px', margin: 0 }}>
          {portfolioData.bio}
        </p>
      </header>

      <div className="about-columns" style={{ display: 'grid', gap: '32px' }}>
        <div>
          <h3 style={sectionHeadingStyle}>Personal Story</h3>
          <p style={bodyTextStyle}>
            From writing my first Java program to building immersive 3D web experiences, every step
            has been driven by curiosity and a love for crafting software that feels alive. I blend
            computer science fundamentals with modern full stack tooling to ship products that are
            fast, beautiful, and meaningful.
          </p>
          <h3 style={{ ...sectionHeadingStyle, marginTop: '24px' }}>Interests</h3>
          <ul style={{ ...bodyTextStyle, paddingLeft: '18px', margin: 0 }}>
            <li>3D graphics &amp; shader programming</li>
            <li>Interactive storytelling on the web</li>
            <li>Open-source tooling &amp; developer experience</li>
            <li>Game-inspired UI and gamification</li>
          </ul>
        </div>

        <div>
          <h3 style={sectionHeadingStyle}>Stats</h3>
          <div className="stats-grid" style={{ display: 'grid', gap: '16px' }}>
            {stats.map((stat) => (
              <div key={stat.label} style={statCardStyle}>
                <span style={{ fontSize: '28px', fontWeight: 700, color: '#06B6D4' }}>
                  {stat.value}
                </span>
                <span style={{ fontSize: '11px', color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
          <h3 style={{ ...sectionHeadingStyle, marginTop: '24px' }}>Recent Experience</h3>
          {portfolioData.experience.slice(0, 2).map((exp) => (
            <div key={exp.role} style={{ marginBottom: '16px' }}>
              <p style={{ margin: 0, color: '#e2e8f0', fontWeight: 600 }}>{exp.role}</p>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
                {exp.company} · {exp.duration}
              </p>
            </div>
          ))}
          <h3 style={{ ...sectionHeadingStyle, marginTop: '24px' }}>Connect</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <a href={portfolioData.contact.github} target="_blank" rel="noreferrer" style={linkButtonStyle}>
              GitHub — chathuranga00
            </a>
            <a href={portfolioData.contact.linkedin} target="_blank" rel="noreferrer" style={linkButtonStyle}>
              LinkedIn
            </a>
            <a href={`mailto:${portfolioData.contact.email}`} style={linkButtonStyle}>
              {portfolioData.contact.email}
            </a>
          </div>
        </div>
      </div>

    </div>
  )
}

function SkillBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setWidth(level), 100 + delay)
    return () => clearTimeout(timer)
  }, [level, delay])

  return (
    <div style={skillCardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <span style={{ fontSize: '22px' }}>{SKILL_ICONS[name] ?? '◆'}</span>
        <span style={{ color: '#e2e8f0', fontWeight: 600, flex: 1 }}>{name}</span>
        <span style={{ color: '#06B6D4', fontSize: '13px', fontFamily: 'monospace' }}>{level}%</span>
      </div>
      <div style={{ height: '6px', background: 'rgba(30, 58, 138, 0.4)', borderRadius: '3px', overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${width}%`,
            background: 'linear-gradient(90deg, #06B6D4, #3B82F6)',
            borderRadius: '3px',
            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 0 10px rgba(6, 182, 212, 0.5)',
          }}
        />
      </div>
    </div>
  )
}

function SkillsPanel() {
  let delay = 0

  return (
    <div>
      <h2 style={panelTitleStyle}>Skills Arsenal</h2>
      {Object.entries(SKILL_CATEGORIES).map(([category, skillNames]) => {
        const skills = portfolioData.skills.filter((s) => skillNames.includes(s.name))
        if (skills.length === 0) return null

        return (
          <div key={category} style={{ marginBottom: '36px' }}>
            <h3 style={sectionHeadingStyle}>{category}</h3>
            <div className="skills-grid">
              {skills.map((skill) => {
                const d = delay
                delay += 80
                return <SkillBar key={skill.name} name={skill.name} level={skill.level} delay={d} />
              })}
            </div>
          </div>
        )
      })}
      <style>{`
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        @media (max-width: 900px) {
          .skills-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 520px) {
          .skills-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}

function ProjectsPanel() {
  return (
    <div>
      <h2 style={panelTitleStyle}>Mission Log — Projects</h2>
      <div className="projects-grid">
        {portfolioData.projects.map((project) => (
          <div key={project.name} className="project-card" style={projectCardStyle}>
            <span
              style={{
                fontSize: '10px',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#64748b',
              }}
            >
              {project.category}
            </span>
            <h3 style={{ margin: '8px 0', fontSize: '20px', fontWeight: 700, color: '#f1f5f9' }}>
              {project.name}
            </h3>
            <p style={{ ...bodyTextStyle, fontSize: '14px', marginBottom: '16px' }}>
              {project.description}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  style={{
                    fontSize: '11px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: `${TAG_COLORS[tech] ?? '#64748b'}22`,
                    border: `1px solid ${TAG_COLORS[tech] ?? '#64748b'}66`,
                    color: TAG_COLORS[tech] ?? '#94a3b8',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <a href={project.githubUrl} target="_blank" rel="noreferrer" style={linkButtonStyle}>
                GitHub
              </a>
              <a href={project.liveUrl} target="_blank" rel="noreferrer" style={liveButtonStyle}>
                Live Demo
              </a>
            </div>
          </div>
        ))}
      </div>
      <style>{`
        .projects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }
        .project-card {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .project-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 40px rgba(6, 182, 212, 0.25), 0 0 20px rgba(59, 130, 246, 0.15);
        }
      `}</style>
    </div>
  )
}

function EducationPanel() {
  return (
    <div>
      <h2 style={panelTitleStyle}>Education Timeline</h2>
      <div style={{ position: 'relative', paddingLeft: '32px' }}>
        <div
          style={{
            position: 'absolute',
            left: '11px',
            top: '8px',
            bottom: '8px',
            width: '2px',
            background: 'linear-gradient(180deg, #06B6D4, #3B82F6)',
            opacity: 0.4,
          }}
        />
        {portfolioData.education.map((edu) => (
          <div key={edu.university} style={{ position: 'relative', marginBottom: '40px', paddingLeft: '24px' }}>
            <div
              style={{
                position: 'absolute',
                left: '-21px',
                top: '4px',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: '#06B6D4',
                boxShadow: '0 0 16px rgba(6, 182, 212, 0.8), 0 0 32px rgba(59, 130, 246, 0.4)',
              }}
            />
            <span
              style={{
                display: 'inline-block',
                fontSize: '12px',
                fontFamily: 'monospace',
                color: '#06B6D4',
                marginBottom: '8px',
                padding: '4px 10px',
                border: '1px solid rgba(6, 182, 212, 0.4)',
                borderRadius: '4px',
              }}
            >
              {edu.year}
            </span>
            <h3 style={{ margin: '8px 0 4px', color: '#f1f5f9', fontSize: '18px' }}>{edu.university}</h3>
            <p style={{ margin: '0 0 4px', color: '#94a3b8' }}>{edu.degree}</p>
            <p style={{ margin: 0, color: '#06B6D4', fontFamily: 'monospace', fontSize: '13px' }}>
              GPA: {edu.gpa}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ContactPanel() {
  const [particles, setParticles] = useState<Particle[]>([])
  const [submitted, setSubmitted] = useState(false)

  const launchBurst = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const colors = ['#06B6D4', '#3B82F6', '#7DD3FC', '#00ffff']

    const burst: Particle[] = Array.from({ length: 24 }, (_, i) => ({
      id: Date.now() + i,
      x: cx + (Math.random() - 0.5) * 20,
      y: cy + (Math.random() - 0.5) * 20,
      color: colors[i % colors.length],
    }))

    setParticles(burst)
    setSubmitted(true)
    setTimeout(() => setParticles([]), 1200)
  }, [])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
  }

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <h2
        style={{
          ...panelTitleStyle,
          textAlign: 'center',
          fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
        }}
      >
        Send a Transmission
      </h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {(['Name', 'Email'] as const).map((field) => (
          <div key={field}>
            <label style={terminalLabelStyle}>
              {`> ${field.toLowerCase()}_input:`}
            </label>
            <input
              type={field === 'Email' ? 'email' : 'text'}
              required
              placeholder={`Enter ${field.toLowerCase()}...`}
              style={terminalInputStyle}
            />
          </div>
        ))}
        <div>
          <label style={terminalLabelStyle}>{'> message_payload:'}</label>
          <textarea
            required
            rows={5}
            placeholder="Type your message..."
            style={{ ...terminalInputStyle, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', margin: '8px 0' }}>
          {[
            { label: 'GitHub', href: portfolioData.contact.github, icon: '⌘' },
            { label: 'LinkedIn', href: portfolioData.contact.linkedin, icon: 'in' },
            { label: 'Email', href: `mailto:${portfolioData.contact.email}`, icon: '@' },
          ].map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              title={social.label}
              style={socialButtonStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 0 24px rgba(0, 255, 255, 0.6)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 0 12px rgba(6, 182, 212, 0.3)'
              }}
            >
              {social.icon}
            </a>
          ))}
        </div>

        <button type="submit" onClick={launchBurst} style={launchButtonStyle}>
          {submitted ? 'Transmission Sent ✓' : 'Launch Message'}
        </button>
      </form>

      {particles.map((p, i) => (
        <motion.span
          key={p.id}
          initial={{ x: p.x, y: p.y, opacity: 1, scale: 1 }}
          animate={{
            x: p.x + (Math.random() - 0.5) * 200,
            y: p.y + (Math.random() - 0.5) * 200 - 80,
            opacity: 0,
            scale: 0,
          }}
          transition={{ duration: 1, ease: 'easeOut', delay: i * 0.02 }}
          style={{
            position: 'fixed',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: p.color,
            pointerEvents: 'none',
            zIndex: 200,
            boxShadow: `0 0 8px ${p.color}`,
          }}
        />
      ))}
    </div>
  )
}

function PanelContent({ section }: { section: PlanetSection }) {
  switch (section) {
    case 'about':
      return <AboutPanel />
    case 'skills':
      return <SkillsPanel />
    case 'projects':
      return <ProjectsPanel />
    case 'education':
      return <EducationPanel />
    case 'contact':
      return <ContactPanel />
    default:
      return null
  }
}

export default function PlanetPanel({ section, isOpen, onClose }: PlanetPanelProps) {
  const [panelBgUrl, setPanelBgUrl] = useState<string | null>(null)

  const handleClose = useCallback(() => {
    textureManager.disposePanelTextures()
    setPanelBgUrl(null)
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!isOpen) {
      textureManager.disposePanelTextures()
      setPanelBgUrl(null)
      return
    }

    textureManager.loadPanelJpg(TEXTURE_URLS.panelBackground, () => {
      setPanelBgUrl(TEXTURE_URLS.panelBackground)
    })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }

    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, handleClose])

  return (
    <>
      <style>{panelGlobalStyles}</style>
      <AnimatePresence>
      {isOpen && section && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(2, 6, 23, 0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            overflow: 'auto',
          }}
          onClick={handleClose}
        >
          <motion.div
            className="planet-panel-inner"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '960px',
              maxHeight: '85vh',
              overflow: 'auto',
              padding: '40px 36px',
              borderRadius: '12px',
              border: '1px solid rgba(6, 182, 212, 0.25)',
              background: panelBgUrl
                ? `rgba(15, 23, 42, 0.85) url(${panelBgUrl}) center/cover no-repeat`
                : 'rgba(15, 23, 42, 0.6)',
              boxShadow: '0 0 60px rgba(6, 182, 212, 0.1)',
            }}
          >
            {section === 'about' && <div className="panel-border-trace" />}
            <CloseButton onClose={handleClose} />
            <PanelContent key={section} section={section} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}

const panelTitleStyle: CSSProperties = {
  fontFamily: '"Courier New", Courier, monospace',
  fontSize: '1.75rem',
  color: '#7DD3FC',
  margin: '0 0 28px',
  textShadow: '0 0 20px rgba(125, 211, 252, 0.5)',
}

const sectionHeadingStyle: CSSProperties = {
  fontSize: '13px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: '#06B6D4',
  margin: '0 0 12px',
}

const bodyTextStyle: CSSProperties = {
  color: '#94a3b8',
  lineHeight: 1.7,
  fontSize: '15px',
}

const statCardStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  padding: '16px',
  borderRadius: '8px',
  background: 'rgba(6, 182, 212, 0.08)',
  border: '1px solid rgba(6, 182, 212, 0.2)',
}

const skillCardStyle: CSSProperties = {
  padding: '16px',
  borderRadius: '8px',
  background: 'rgba(15, 23, 42, 0.8)',
  border: '1px solid rgba(59, 130, 246, 0.2)',
}

const projectCardStyle: CSSProperties = {
  padding: '24px',
  borderRadius: '10px',
  background: 'rgba(15, 23, 42, 0.7)',
  border: '1px solid rgba(59, 130, 246, 0.15)',
}

const linkButtonStyle: CSSProperties = {
  fontSize: '12px',
  padding: '8px 16px',
  borderRadius: '4px',
  border: '1px solid rgba(148, 163, 184, 0.4)',
  color: '#cbd5e1',
  textDecoration: 'none',
  fontFamily: 'monospace',
  transition: 'border-color 0.2s',
}

const liveButtonStyle: CSSProperties = {
  ...linkButtonStyle,
  border: '1px solid rgba(6, 182, 212, 0.5)',
  color: '#06B6D4',
  background: 'rgba(6, 182, 212, 0.1)',
}

const terminalLabelStyle: CSSProperties = {
  display: 'block',
  fontFamily: 'monospace',
  fontSize: '12px',
  color: '#06B6D4',
  marginBottom: '8px',
}

const terminalInputStyle: CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  fontFamily: 'monospace',
  fontSize: '14px',
  color: '#7DD3FC',
  background: 'rgba(0, 0, 0, 0.5)',
  border: '1px solid rgba(6, 182, 212, 0.3)',
  borderRadius: '4px',
  outline: 'none',
  boxSizing: 'border-box',
}

const socialButtonStyle: CSSProperties = {
  width: '48px',
  height: '48px',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'monospace',
  fontWeight: 700,
  fontSize: '16px',
  color: '#7DD3FC',
  background: 'rgba(0, 0, 0, 0.5)',
  border: '1px solid rgba(0, 255, 255, 0.4)',
  textDecoration: 'none',
  boxShadow: '0 0 12px rgba(6, 182, 212, 0.3)',
  transition: 'box-shadow 0.2s',
}

const panelGlobalStyles = `
  .about-columns {
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  }

  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }

  .projects-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }

  @media (max-width: 767px) {
    .about-columns,
    .stats-grid,
    .skills-grid,
    .projects-grid {
      grid-template-columns: 1fr !important;
    }

    .planet-panel-inner {
      padding: 24px 16px !important;
      max-height: 90vh !important;
    }
  }

  .panel-border-trace {
    position: absolute;
    inset: 0;
    border-radius: 12px;
    pointer-events: none;
    border: 2px solid transparent;
    background: linear-gradient(90deg, #06B6D4, #3B82F6, #06B6D4) border-box;
    -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    animation: borderTrace 2.5s ease-in-out forwards;
  }
  @keyframes borderTrace {
    0% { clip-path: inset(0 100% 100% 0); opacity: 0; }
    15% { opacity: 1; }
    50% { clip-path: inset(0 0 0 0); }
    100% { clip-path: inset(0 0 0 0); opacity: 0.7; }
  }
`

const launchButtonStyle: CSSProperties = {
  fontFamily: 'monospace',
  fontSize: '14px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  padding: '14px 32px',
  color: '#7DD3FC',
  background: 'rgba(6, 182, 212, 0.15)',
  border: '1px solid #06B6D4',
  borderRadius: '4px',
  cursor: 'pointer',
  alignSelf: 'center',
  marginTop: '8px',
  transition: 'box-shadow 0.2s, background 0.2s',
}
