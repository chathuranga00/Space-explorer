import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSpaceStore } from '../../store/spaceStore'

export default function Badges() {
  const { badgeNotifications, dismissBadgeNotification, isWormholing } = useSpaceStore()

  useEffect(() => {
    if (badgeNotifications.length === 0) return

    const timers = badgeNotifications.map((badge) =>
      setTimeout(() => dismissBadgeNotification(badge.earnedAt), 4000),
    )

    return () => timers.forEach(clearTimeout)
  }, [badgeNotifications, dismissBadgeNotification])

  if (isWormholing) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        zIndex: 110,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {badgeNotifications.map((badge) => (
          <motion.div
            key={badge.earnedAt}
            initial={{ x: 120, opacity: 0, scale: 0.9 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 120, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 18px',
              minWidth: '280px',
              background: 'rgba(2, 6, 23, 0.95)',
              border: '1px solid rgba(6, 182, 212, 0.5)',
              borderRadius: '10px',
              boxShadow: '0 8px 32px rgba(6, 182, 212, 0.2), 0 0 20px rgba(59, 130, 246, 0.15)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <span style={{ fontSize: '28px', lineHeight: 1 }}>{badge.icon}</span>
            <div>
              <p
                style={{
                  margin: 0,
                  fontFamily: '"Courier New", Courier, monospace',
                  fontSize: '12px',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#06B6D4',
                  fontWeight: 700,
                }}
              >
                Badge Earned — {badge.title}
              </p>
              <p
                style={{
                  margin: '4px 0 0',
                  fontFamily: '"Courier New", Courier, monospace',
                  fontSize: '11px',
                  color: '#94a3b8',
                  lineHeight: 1.4,
                }}
              >
                {badge.description}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
