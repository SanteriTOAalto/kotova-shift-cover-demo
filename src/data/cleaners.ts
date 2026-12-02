import type { Cleaner } from '../types'

export const cleanerName = (id: string): string =>
  cleaners.find((c) => c.id === id)?.name ?? id

export const cleaners: Cleaner[] = [
  {
    id: 'siivoaja1',
    name: 'Siivoaja1',
    area: 'Helsinki',
    maxHoursPerDay: 8,
    keys: ['kamppi', 'redi', 'tripla'],
  },
  {
    id: 'siivoaja2',
    name: 'Siivoaja2',
    area: 'Helsinki',
    maxHoursPerDay: 6,
    keys: ['redi'],
  },
  {
    id: 'siivoaja3',
    name: 'Siivoaja3',
    area: 'Espoo',
    maxHoursPerDay: 8,
    keys: ['kamppi', 'iso-omena', 'sello', 'lippulaiva', 'myyrmanni'],
  },
  {
    id: 'siivoaja4',
    name: 'Siivoaja4',
    area: 'Espoo',
    maxHoursPerDay: 6,
    keys: [],
  },
  {
    id: 'siivoaja5',
    name: 'Siivoaja5',
    area: 'Vantaa',
    maxHoursPerDay: 8,
    keys: ['jumbo', 'myyrmanni', 'flamingo'],
  },
  {
    id: 'siivoaja6',
    name: 'Siivoaja6',
    area: 'Vantaa',
    maxHoursPerDay: 6,
    keys: ['kamppi', 'tripla', 'jumbo', 'flamingo'],
  },
  {
    id: 'siivoaja7',
    name: 'Siivoaja7',
    area: 'Helsinki',
    maxHoursPerDay: 8,
    keys: ['kamppi', 'tripla', 'redi'],
  },
  {
    id: 'siivoaja8',
    name: 'Siivoaja8',
    area: 'Vantaa',
    maxHoursPerDay: 8,
    keys: ['myyrmanni', 'iso-omena'],
  },
]
