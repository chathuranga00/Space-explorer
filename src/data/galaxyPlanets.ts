import * as THREE from 'three'
import type { PlanetSection } from '../components/space/Planet'

export interface GalaxyPlanetConfig {
  label: string
  section: PlanetSection
  position: [number, number, number]
  radius: number
  orbitRadius: number
  orbitSpeed: number
  color: string
  emissiveColor: string
  hasRings?: boolean
  hasAtmosphere?: boolean
}

export const GALAXY_PLANETS: GalaxyPlanetConfig[] = [
  {
    label: 'About',
    section: 'about',
    position: [25, 0, 0],
    radius: 2.5,
    orbitRadius: 25,
    orbitSpeed: 0.008,
    color: '#2dd4bf',
    emissiveColor: '#0f766e',
    hasAtmosphere: true,
  },
  {
    label: 'Skills',
    section: 'skills',
    position: [0, 0, 38],
    radius: 2,
    orbitRadius: 38,
    orbitSpeed: 0.006,
    color: '#22d3ee',
    emissiveColor: '#0891b2',
    hasAtmosphere: true,
  },
  {
    label: 'Projects',
    section: 'projects',
    position: [-52, 0, 0],
    radius: 3.5,
    orbitRadius: 52,
    orbitSpeed: 0.004,
    color: '#f97316',
    emissiveColor: '#c2410c',
    hasAtmosphere: true,
  },
  {
    label: 'Education',
    section: 'education',
    position: [0, 0, -65],
    radius: 1.8,
    orbitRadius: 65,
    orbitSpeed: 0.003,
    color: '#fbbf24',
    emissiveColor: '#b45309',
    hasRings: true,
  },
  {
    label: 'Contact',
    section: 'contact',
    position: [78, 0, 0],
    radius: 2.2,
    orbitRadius: 78,
    orbitSpeed: 0.002,
    color: '#e879f9',
    emissiveColor: '#a21caf',
    hasAtmosphere: true,
  },
]

export function getInitialOrbitAngle(planet: GalaxyPlanetConfig): number {
  return Math.atan2(
    planet.position[2],
    planet.position[0] !== 0 ? planet.position[0] : planet.orbitRadius,
  )
}

export function getPlanetWorldPosition(
  planet: GalaxyPlanetConfig,
  elapsed: number,
  target = new THREE.Vector3(),
): THREE.Vector3 {
  const angle = getInitialOrbitAngle(planet) + planet.orbitSpeed * elapsed
  return target.set(
    Math.cos(angle) * planet.orbitRadius,
    planet.position[1],
    Math.sin(angle) * planet.orbitRadius,
  )
}

export const PROXIMITY_RADIUS = 8
