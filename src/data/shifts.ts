import type { Shift } from '../types'

export const SEED_DATE = '2026-12-07'

const shift = (
  id: string,
  siteId: string,
  cleanerId: string,
  start: string,
  end: string,
  status: Shift['status'] = 'planned',
): Shift => ({ id, siteId, cleanerId, date: SEED_DATE, start, end, status })

/** Seed day starts with planned shifts only (no pre-marked done shifts). */
export const shifts: Shift[] = [
  // siivoaja1 (Helsinki)
  shift('shift-02', 'kamppi', 'siivoaja1', '08:00', '10:00'),
  shift('shift-03', 'tripla', 'siivoaja1', '10:30', '13:00'),
  shift('shift-04', 'forum', 'siivoaja1', '13:30', '15:00'),
  // siivoaja2 (Helsinki)
  shift('shift-05', 'redi', 'siivoaja2', '08:00', '11:00'),
  shift('shift-06', 'itis', 'siivoaja2', '12:00', '13:30'),
  // siivoaja3 (Espoo)
  shift('shift-08', 'sello', 'siivoaja3', '10:30', '12:30'),
  shift('shift-09', 'lippulaiva', 'siivoaja3', '13:00', '15:00'),
  // siivoaja4 (Espoo)
  shift('shift-10', 'tapiola-ainoa', 'siivoaja4', '09:00', '10:30'),
  shift('shift-11', 'entresse', 'siivoaja4', '11:00', '12:30'),
  // siivoaja5 (Vantaa)
  shift('shift-12', 'dixi', 'siivoaja5', '07:00', '08:30'),
  shift('shift-13', 'myyrmanni', 'siivoaja5', '09:00', '10:30'),
  shift('shift-14', 'flamingo', 'siivoaja5', '11:30', '15:00'),
  // siivoaja6 (Vantaa)
  shift('shift-16', 'jumbo', 'siivoaja6', '13:30', '15:30'),
  // siivoaja7 (Helsinki) — free morning; can cover Kamppi/Tripla when siivoaja1 is absent
  shift('shift-17', 'isomyyri', 'siivoaja7', '14:00', '15:30'),
  // siivoaja8 (Vantaa) — free morning; can cover Dixi/Myyrmanni when siivoaja5 is absent
  shift('shift-18', 'iso-omena', 'siivoaja8', '13:00', '15:00'),
]
