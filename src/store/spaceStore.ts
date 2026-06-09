import { create } from 'zustand'
import type { PlanetSection } from '../components/space/Planet'
import { BADGE_DEFINITIONS, TOTAL_PLANETS, type BadgeDefinition } from '../data/badges'

export interface NearestPlanetInfo {
  name: string
  section: PlanetSection
  distance: number
}

export type Vec3 = [number, number, number]

export interface BadgeNotification extends BadgeDefinition {
  earnedAt: number
}

interface SpaceStore {
  currentSection: string
  targetSection: PlanetSection
  isLanding: boolean
  visitedPlanets: Set<string>
  earnedBadges: Set<string>
  badgeNotifications: BadgeNotification[]
  visitLog: { section: string; time: number }[]
  missionProgress: number
  shipPosition: { x: number; y: number; z: number }
  nearestPlanet: NearestPlanetInfo | null
  isApproaching: boolean

  isWormholing: boolean
  wormholeTarget: Vec3 | null
  wormholeStart: Vec3 | null
  wormholeSection: PlanetSection | null
  wormholePlanetName: string
  wormholePlanetRadius: number
  wormholeProgress: number
  panelToOpen: PlanetSection | null

  easterEggsFound: Set<string>
  activeEasterEgg: string | null

  setCurrentSection: (section: string) => void
  setTargetSection: (section: PlanetSection) => void
  setIsLanding: (value: boolean) => void
  visitPlanet: (section: string) => void
  setShipPosition: (x: number, y: number, z: number) => void
  setNearestPlanet: (info: NearestPlanetInfo | null) => void
  setIsApproaching: (value: boolean) => void
  setWormholeProgress: (progress: number) => void
  startWormhole: (
    section: PlanetSection,
    target: Vec3,
    planetName: string,
    planetRadius: number,
    start: Vec3,
  ) => void
  completeWormhole: () => void
  clearPanelToOpen: () => void
  dismissBadgeNotification: (earnedAt: number) => void
  discoverEasterEgg: (id: string) => void
  setActiveEasterEgg: (id: string | null) => void
}

function calcMissionProgress(visited: Set<string>): number {
  return Math.round((visited.size / TOTAL_PLANETS) * 100)
}

function awardBadge(
  badgeId: string,
  earned: Set<string>,
  queue: BadgeNotification[],
): { earned: Set<string>; queue: BadgeNotification[] } | null {
  if (earned.has(badgeId)) return null
  const def = BADGE_DEFINITIONS.find((b) => b.id === badgeId)
  if (!def) return null

  const nextEarned = new Set(earned)
  nextEarned.add(badgeId)
  return {
    earned: nextEarned,
    queue: [...queue, { ...def, earnedAt: Date.now() }],
  }
}

function evaluateBadges(
  visited: Set<string>,
  earned: Set<string>,
  queue: BadgeNotification[],
  visitLog: { section: string; time: number }[],
): {
  earned: Set<string>
  queue: BadgeNotification[]
} {
  let nextEarned = earned
  let nextQueue = queue

  const apply = (id: string) => {
    const result = awardBadge(id, nextEarned, nextQueue)
    if (result) {
      nextEarned = result.earned
      nextQueue = result.queue
    }
  }

  if (visited.size >= 1) apply('first-step')
  if (visited.size >= 3) apply('explorer')
  if (visited.size >= TOTAL_PLANETS) apply('planet-master')
  if (visited.size >= TOTAL_PLANETS) apply('galaxy-discoverer')

  for (let i = 0; i < visitLog.length; i++) {
    for (let j = i + 1; j < visitLog.length; j++) {
      if (
        visitLog[i].section !== visitLog[j].section &&
        Math.abs(visitLog[j].time - visitLog[i].time) <= 60_000
      ) {
        apply('speed-navigator')
        break
      }
    }
  }

  return { earned: nextEarned, queue: nextQueue }
}

export const useSpaceStore = create<SpaceStore>((set, get) => ({
  currentSection: '',
  targetSection: 'about',
  isLanding: false,
  visitedPlanets: new Set<string>(),
  earnedBadges: new Set<string>(),
  badgeNotifications: [],
  visitLog: [],
  missionProgress: 0,
  shipPosition: { x: 0, y: 55, z: 110 },
  nearestPlanet: null,
  isApproaching: false,

  isWormholing: false,
  wormholeTarget: null,
  wormholeStart: null,
  wormholeSection: null,
  wormholePlanetName: '',
  wormholePlanetRadius: 2,
  wormholeProgress: 0,
  panelToOpen: null,

  easterEggsFound: new Set<string>(),
  activeEasterEgg: null,

  setCurrentSection: (section) => set({ currentSection: section }),

  setTargetSection: (section) => set({ targetSection: section }),

  setIsLanding: (value) => set({ isLanding: value }),

  visitPlanet: (section) => {
    const { visitedPlanets, earnedBadges, badgeNotifications, visitLog } = get()
    const visited = new Set(visitedPlanets)
    visited.add(section)

    const log = [...visitLog, { section, time: Date.now() }]
    const { earned, queue } = evaluateBadges(visited, earnedBadges, badgeNotifications, log)

    set({
      visitedPlanets: visited,
      visitLog: log,
      earnedBadges: earned,
      badgeNotifications: queue,
      missionProgress: calcMissionProgress(visited),
    })
  },

  setShipPosition: (x, y, z) => set({ shipPosition: { x, y, z } }),

  setNearestPlanet: (info) => set({ nearestPlanet: info }),

  setIsApproaching: (value) => set({ isApproaching: value }),

  setWormholeProgress: (progress) => set({ wormholeProgress: progress }),

  startWormhole: (section, target, planetName, planetRadius, start) => {
    set({
      isWormholing: true,
      wormholeTarget: target,
      wormholeStart: start,
      wormholeSection: section,
      wormholePlanetName: planetName,
      wormholePlanetRadius: planetRadius,
      wormholeProgress: 0,
      panelToOpen: null,
      targetSection: section,
    })
  },

  completeWormhole: () => {
    const { wormholeSection } = get()
    if (wormholeSection) {
      get().visitPlanet(wormholeSection)
    }
    set({
      isWormholing: false,
      wormholeTarget: null,
      wormholeStart: null,
      wormholeProgress: 1,
      panelToOpen: wormholeSection,
      currentSection: wormholeSection ?? '',
    })
  },

  clearPanelToOpen: () => set({ panelToOpen: null }),

  dismissBadgeNotification: (earnedAt) => {
    set({
      badgeNotifications: get().badgeNotifications.filter((n) => n.earnedAt !== earnedAt),
    })
  },

  discoverEasterEgg: (id) => {
    const found = new Set(get().easterEggsFound)
    found.add(id)
    set({ easterEggsFound: found })
  },

  setActiveEasterEgg: (id) => set({ activeEasterEgg: id }),
}))
