import { useState, useMemo, useEffect, type FormEvent, type KeyboardEvent } from 'react'
import { useSpaceStore } from '../../store/spaceStore'
import type { PlanetSection } from '../space/Planet'

const SECTION_MESSAGES: Record<string, string> = {
  default: 'Use WASD to navigate. Click planets to explore.',
  about: 'This is my personal story. Click to learn more!',
  skills: 'My technical arsenal awaits. Come see my powers!',
  projects: 'My greatest creations live here. Click to explore!',
  education: 'My knowledge journey is mapped here.',
  contact: 'Ready to connect? Transmit a message!',
}

const COMMANDS: Record<string, { action: 'navigate' | 'panel'; section: PlanetSection; reply: string }> = {
  about: { action: 'navigate', section: 'about', reply: 'Plotting course to About planet...' },
  skills: { action: 'panel', section: 'skills', reply: 'Opening skills arsenal panel!' },
  projects: { action: 'navigate', section: 'projects', reply: 'Heading to Projects sector!' },
  contact: { action: 'navigate', section: 'contact', reply: 'Routing to Contact beacon!' },
}

export interface AIRobotProps {
  onNavigateToPlanet: (section: PlanetSection) => void
  onOpenPanel: (section: PlanetSection) => void
}

export default function AIRobot({ onNavigateToPlanet, onOpenPanel }: AIRobotProps) {
  const { currentSection, isWormholing } = useSpaceStore()
  const [chatOpen, setChatOpen] = useState(false)
  const [input, setInput] = useState('')
  const [chatLog, setChatLog] = useState<{ role: 'user' | 'bot'; text: string }[]>([])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [bubbleVisible, setBubbleVisible] = useState(true)

  const contextualMessage = useMemo(() => {
    if (currentSection && SECTION_MESSAGES[currentSection]) {
      return SECTION_MESSAGES[currentSection]
    }
    return SECTION_MESSAGES.default
  }, [currentSection])

  const displayMessage =
    chatLog.length > 0 && chatLog[chatLog.length - 1].role === 'bot'
      ? chatLog[chatLog.length - 1].text
      : contextualMessage

  useEffect(() => {
    if (!chatOpen) {
      setBubbleVisible(true)
    }
  }, [contextualMessage, chatOpen])

  const speak = (text: string) => {
    setIsSpeaking(true)
    setChatLog((prev) => [...prev, { role: 'bot', text }])
    setTimeout(() => setIsSpeaking(false), 2000)
  }

  const handleRobotClick = () => {
    setChatOpen((open) => !open)
    if (!chatOpen) {
      setBubbleVisible(true)
    }
  }

  const processCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    setChatLog((prev) => [...prev, { role: 'user', text: raw }])

    const match = COMMANDS[cmd]
    if (match) {
      speak(match.reply)
      if (match.action === 'navigate') {
        onNavigateToPlanet(match.section)
      } else {
        onOpenPanel(match.section)
      }
      return
    }

    speak('I can guide you to: about, skills, projects, contact')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    processCommand(input)
    setInput('')
  }

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') return
    if (e.key === 'Escape') setChatOpen(false)
  }

  if (isWormholing) return null

  return (
    <>
      <style>{robotStyles}</style>

      <div className="ai-robot-container">
        {bubbleVisible && !chatOpen && (
          <div className="ai-speech-bubble">
            <p>{displayMessage}</p>
          </div>
        )}

        {chatOpen && (
          <div className="ai-chat-panel">
            <div className="ai-chat-header">
              <span>GUIDE-7 NAV AI</span>
              <button type="button" onClick={() => setChatOpen(false)} aria-label="Close chat">
                ✕
              </button>
            </div>
            <div className="ai-chat-log">
              {chatLog.length === 0 && (
                <p className="ai-chat-hint">Try: about · skills · projects · contact</p>
              )}
              {chatLog.map((msg, i) => (
                <p key={i} className={msg.role === 'user' ? 'ai-chat-user' : 'ai-chat-bot'}>
                  {msg.role === 'user' ? '> ' : '🤖 '}
                  {msg.text}
                </p>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="ai-chat-form">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Enter command..."
                autoFocus
              />
              <button type="submit">Send</button>
            </form>
          </div>
        )}

        <button
          type="button"
          className="ai-robot"
          onClick={handleRobotClick}
          aria-label="Open AI guide"
        >
          <div className={`ai-antenna ${isSpeaking ? 'ai-antenna-flash' : ''}`} />
          <div className="ai-head">
            <div className="ai-eyes">
              <div className="ai-eye ai-eye-left" />
              <div className="ai-eye ai-eye-right" />
            </div>
            <div className="ai-mouth">
              <span className="ai-bar" />
              <span className="ai-bar" />
              <span className="ai-bar" />
              <span className="ai-bar" />
              <span className="ai-bar" />
            </div>
          </div>
        </button>
      </div>
    </>
  )
}

const robotStyles = `
  .ai-robot-container {
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 60;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
  }

  .ai-robot {
    position: relative;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    animation: ai-float 4s ease-in-out infinite;
  }

  @keyframes ai-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
  }

  .ai-antenna {
    position: absolute;
    top: -14px;
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    height: 12px;
    background: #06B6D4;
    border-radius: 1px;
  }

  .ai-antenna::after {
    content: '';
    position: absolute;
    top: -5px;
    left: 50%;
    transform: translateX(-50%);
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #06B6D4;
    box-shadow: 0 0 6px #06B6D4;
  }

  .ai-antenna-flash::after {
    animation: ai-antenna-flash 0.4s ease-in-out infinite alternate;
  }

  @keyframes ai-antenna-flash {
    from { background: #06B6D4; box-shadow: 0 0 6px #06B6D4; }
    to { background: #ffffff; box-shadow: 0 0 14px #00ffff; }
  }

  .ai-head {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: rgba(2, 6, 23, 0.95);
    border: 2px solid #06B6D4;
    box-shadow: 0 0 20px rgba(6, 182, 212, 0.3), inset 0 0 20px rgba(6, 182, 212, 0.05);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: box-shadow 0.3s;
  }

  .ai-robot:hover .ai-head {
    box-shadow: 0 0 30px rgba(6, 182, 212, 0.5), inset 0 0 20px rgba(6, 182, 212, 0.1);
  }

  .ai-eyes {
    display: flex;
    gap: 14px;
    margin-top: 4px;
  }

  .ai-eye {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #7DD3FC;
    box-shadow: 0 0 10px rgba(125, 211, 252, 0.8);
    animation: ai-eye-pulse 3s ease-in-out infinite;
  }

  .ai-eye-right {
    animation-delay: 0.15s;
  }

  @keyframes ai-eye-pulse {
    0%, 45%, 55%, 100% { transform: scaleY(1); opacity: 1; }
    50% { transform: scaleY(0.1); opacity: 0.6; }
  }

  .ai-mouth {
    display: flex;
    align-items: flex-end;
    gap: 3px;
    height: 16px;
  }

  .ai-bar {
    display: block;
    width: 4px;
    background: #06B6D4;
    border-radius: 2px;
    animation: ai-bar-dance 0.8s ease-in-out infinite;
  }

  .ai-bar:nth-child(1) { animation-delay: 0s; height: 6px; }
  .ai-bar:nth-child(2) { animation-delay: 0.1s; height: 10px; }
  .ai-bar:nth-child(3) { animation-delay: 0.2s; height: 14px; }
  .ai-bar:nth-child(4) { animation-delay: 0.3s; height: 10px; }
  .ai-bar:nth-child(5) { animation-delay: 0.4s; height: 6px; }

  @keyframes ai-bar-dance {
    0%, 100% { transform: scaleY(0.5); opacity: 0.5; }
    50% { transform: scaleY(1); opacity: 1; }
  }

  .ai-speech-bubble {
    max-width: 240px;
    padding: 12px 16px;
    background: rgba(2, 6, 23, 0.92);
    border: 1px solid rgba(6, 182, 212, 0.5);
    border-radius: 12px 12px 4px 12px;
    backdrop-filter: blur(8px);
    transform-origin: bottom right;
    animation: ai-bubble-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  }

  .ai-speech-bubble p {
    margin: 0;
    font-family: "Courier New", Courier, monospace;
    font-size: 11px;
    line-height: 1.5;
    color: #7DD3FC;
  }

  @keyframes ai-bubble-in {
    from { transform: scale(0); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }

  .ai-chat-panel {
    width: 280px;
    background: rgba(2, 6, 23, 0.95);
    border: 1px solid rgba(6, 182, 212, 0.4);
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    transform-origin: bottom right;
    animation: ai-bubble-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  }

  .ai-chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 14px;
    background: rgba(6, 182, 212, 0.1);
    border-bottom: 1px solid rgba(6, 182, 212, 0.25);
    font-family: "Courier New", Courier, monospace;
    font-size: 10px;
    letter-spacing: 0.12em;
    color: #06B6D4;
  }

  .ai-chat-header button {
    background: none;
    border: none;
    color: #7DD3FC;
    cursor: pointer;
    font-size: 14px;
    padding: 0 4px;
  }

  .ai-chat-log {
    max-height: 160px;
    overflow-y: auto;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ai-chat-hint {
    margin: 0;
    font-family: "Courier New", Courier, monospace;
    font-size: 10px;
    color: #64748b;
    font-style: italic;
  }

  .ai-chat-user,
  .ai-chat-bot {
    margin: 0;
    font-family: "Courier New", Courier, monospace;
    font-size: 11px;
    line-height: 1.4;
  }

  .ai-chat-user { color: #94a3b8; }
  .ai-chat-bot { color: #7DD3FC; }

  .ai-chat-form {
    display: flex;
    gap: 8px;
    padding: 10px 12px;
    border-top: 1px solid rgba(6, 182, 212, 0.2);
  }

  .ai-chat-form input {
    flex: 1;
    padding: 8px 10px;
    font-family: "Courier New", Courier, monospace;
    font-size: 11px;
    color: #7DD3FC;
    background: rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(6, 182, 212, 0.3);
    border-radius: 4px;
    outline: none;
  }

  .ai-chat-form input:focus {
    border-color: #06B6D4;
    box-shadow: 0 0 8px rgba(6, 182, 212, 0.3);
  }

  .ai-chat-form button {
    padding: 8px 12px;
    font-family: "Courier New", Courier, monospace;
    font-size: 10px;
    color: #06B6D4;
    background: rgba(6, 182, 212, 0.15);
    border: 1px solid rgba(6, 182, 212, 0.4);
    border-radius: 4px;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  .ai-chat-form button:hover {
    background: rgba(6, 182, 212, 0.25);
  }

  @media (max-width: 767px) {
    .ai-robot-container {
      bottom: 16px;
      right: auto;
      left: 50%;
      transform: translateX(-50%);
      align-items: center;
    }

    .ai-head {
      width: 48px;
      height: 48px;
      gap: 4px;
    }

    .ai-eye {
      width: 8px;
      height: 8px;
    }

    .ai-eyes {
      gap: 8px;
    }

    .ai-bar:nth-child(1) { height: 4px; }
    .ai-bar:nth-child(2) { height: 6px; }
    .ai-bar:nth-child(3) { height: 8px; }
    .ai-bar:nth-child(4) { height: 6px; }
    .ai-bar:nth-child(5) { height: 4px; }

    .ai-mouth {
      height: 10px;
      gap: 2px;
    }

    .ai-antenna {
      top: -10px;
      height: 8px;
    }

    .ai-speech-bubble {
      max-width: 200px;
      font-size: 10px;
    }

    .ai-chat-panel {
      width: calc(100vw - 48px);
      max-width: 300px;
    }
  }
`
