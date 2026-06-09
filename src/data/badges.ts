export interface BadgeDefinition {
  id: string
  title: string
  description: string
  icon: string
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Visited your first planet in the galaxy.',
    icon: '🚀',
  },
  {
    id: 'explorer',
    title: 'Explorer',
    description: 'Discovered 3 planets across the system.',
    icon: '🛸',
  },
  {
    id: 'planet-master',
    title: 'Planet Master',
    description: 'Visited every planet in the Chathuranga System.',
    icon: '👑',
  },
  {
    id: 'speed-navigator',
    title: 'Speed Navigator',
    description: 'Traveled to 2 planets within 60 seconds.',
    icon: '⚡',
  },
  {
    id: 'galaxy-discoverer',
    title: 'Galaxy Discoverer',
    description: 'Completed the full galactic tour.',
    icon: '🌌',
  },
]

export const TOTAL_PLANETS = 5
