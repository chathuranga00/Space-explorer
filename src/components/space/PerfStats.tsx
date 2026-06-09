import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import Stats from 'three/addons/libs/stats.module.js'

export default function PerfStats() {
  const stats = useMemo(() => new Stats(), [])
  const isDev = import.meta.env.DEV

  useEffect(() => {
    if (!isDev) return

    stats.dom.style.position = 'fixed'
    stats.dom.style.top = '0'
    stats.dom.style.left = '0'
    stats.dom.style.zIndex = '9999'
    document.body.appendChild(stats.dom)

    return () => {
      document.body.removeChild(stats.dom)
    }
  }, [stats, isDev])

  useFrame(() => {
    if (isDev) stats.update()
  })

  return null
}
