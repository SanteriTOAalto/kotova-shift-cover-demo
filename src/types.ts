export type Area = 'Helsinki' | 'Espoo' | 'Vantaa'

export type ShiftStatus = 'planned' | 'done' | 'uncovered'

export interface Cleaner {
  id: string
  name: string
  area: Area
  maxHoursPerDay: number
  /** Ids of sites this cleaner has a key to. */
  keys: string[]
}

export interface Site {
  id: string
  name: string
  area: Area
  durationMinutes: number
  requiresKey: boolean
}

export interface Shift {
  id: string
  siteId: string
  cleanerId: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  /** 24h time, HH:mm. */
  start: string
  end: string
  status: ShiftStatus
}
