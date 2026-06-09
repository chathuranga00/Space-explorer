import { create } from 'zustand'

export interface QualitySettings {
  isMobile: boolean
  isTouch: boolean
  starCount: number
  galaxyParticleCount: number
  planetSegments: number
  sunSegments: number
  sunParticleCount: number
  enablePostProcessing: boolean
  engineParticleCount: number
}

function computeQuality(): QualitySettings {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const isTouch = typeof window !== 'undefined' && 'ontouchstart' in window

  return {
    isMobile,
    isTouch,
    starCount: isMobile ? 3000 : 10000,
    galaxyParticleCount: isMobile ? 5000 : 15000,
    planetSegments: isMobile ? 32 : 64,
    sunSegments: isMobile ? 32 : 64,
    sunParticleCount: isMobile ? 300 : 800,
    enablePostProcessing: !isMobile,
    engineParticleCount: isMobile ? 30 : 60,
  }
}

interface QualityStore extends QualitySettings {
  refresh: () => void
}

export const useQualityStore = create<QualityStore>((set) => ({
  ...computeQuality(),
  refresh: () => set(computeQuality()),
}))
