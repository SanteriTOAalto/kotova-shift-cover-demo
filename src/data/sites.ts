import type { Site } from '../types'

export const siteName = (id: string): string => sites.find((s) => s.id === id)?.name ?? id

export const sites: Site[] = [
  // Helsinki
  { id: 'kamppi', name: 'Kamppi Keskus', area: 'Helsinki', durationMinutes: 120, requiresKey: true },
  { id: 'itis', name: 'Itis', area: 'Helsinki', durationMinutes: 90, requiresKey: false },
  { id: 'redi', name: 'Redi', area: 'Helsinki', durationMinutes: 180, requiresKey: true },
  { id: 'tripla', name: 'Tripla', area: 'Helsinki', durationMinutes: 150, requiresKey: true },
  { id: 'forum', name: 'Forum', area: 'Helsinki', durationMinutes: 90, requiresKey: false },
  // Espoo
  { id: 'iso-omena', name: 'Iso Omena', area: 'Espoo', durationMinutes: 120, requiresKey: true },
  { id: 'sello', name: 'Sello', area: 'Espoo', durationMinutes: 120, requiresKey: true },
  { id: 'tapiola-ainoa', name: 'Ainoa Tapiola', area: 'Espoo', durationMinutes: 90, requiresKey: false },
  { id: 'lippulaiva', name: 'Lippulaiva', area: 'Espoo', durationMinutes: 120, requiresKey: true },
  { id: 'entresse', name: 'Entresse', area: 'Espoo', durationMinutes: 90, requiresKey: false },
  // Vantaa
  { id: 'jumbo', name: 'Jumbo', area: 'Vantaa', durationMinutes: 120, requiresKey: true },
  { id: 'myyrmanni', name: 'Myyrmanni', area: 'Vantaa', durationMinutes: 90, requiresKey: true },
  { id: 'dixi', name: 'Dixi', area: 'Vantaa', durationMinutes: 90, requiresKey: false },
  { id: 'isomyyri', name: 'Isomyyri', area: 'Vantaa', durationMinutes: 90, requiresKey: false },
  { id: 'flamingo', name: 'Flamingo', area: 'Vantaa', durationMinutes: 210, requiresKey: true },
]
