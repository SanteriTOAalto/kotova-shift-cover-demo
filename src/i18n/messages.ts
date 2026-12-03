import type { ShiftStatus } from '../types'

export type Locale = 'fi' | 'en'

export interface Messages {
  brand: string
  appTitle: string
  loginIntro: string
  /** Recruiter-facing: what problem the demo solves. */
  appPurpose: string
  /** Recruiter-facing: demo tech stack, one short sentence. */
  appStack: string
  email: string
  password: string
  loginButton: string
  loginFailed: string
  demoCredentials: (email: string, password: string) => string
  dayShifts: (date: string) => string
  resetDemo: string
  resetConfirm: string
  logOut: string
  languageToggle: string
  warnings: string
  uncoveredHeading: (count: number) => string
  uncoveredHint: string
  cleanersHeading: string
  absent: string
  markAbsent: string
  hours: (worked: string, max: number) => string
  markDone: string
  chooseSubstitute: string
  confirmAssign: string
  noSubstituteAvailable: string
  delayShiftLater: (minutes: number) => string
  delayShiftHint: string
  noShifts: string
  substituteNote: (original: string) => string
  originally: (name: string) => string
  bestChoice: string
  remaining: (amount: string) => string
  confirmSubstitute: string
  notSuitable: (count: number) => string
  whyNotSuitable: (count: number) => string
  suitableCount: (count: number) => string
  noSuitable: (site: string, start: string, end: string) => string
  freeAt: (start: string, end: string) => string
  hasKey: (site: string) => string
  noKeyNeeded: string
  sameArea: (area: string) => string
  differentArea: (cleanerArea: string, siteArea: string) => string
  hoursLeft: (amount: string) => string
  tightTravel: (gapMinutes: number, fromArea: string, toArea: string) => string
  notUsualSite: (site: string) => string
  overlap: (cleaner: string, aStart: string, aEnd: string, bStart: string, bEnd: string) => string
  overtime: (cleaner: string, worked: string, max: number) => string
  statusLabels: Record<ShiftStatus, string>
}

const fi: Messages = {
  brand: 'Kotova',
  appTitle: 'Kotova shift cover demo',
  loginIntro: 'Kirjaudu sisään nähdäksesi päivän vuorot.',
  appPurpose:
    'Kun siivoaja sairastuu, demo ehdottaa sijaisia alueen ja vapaiden tuntien mukaan — pehmeät varoitukset (esim. ei vakio kohde) auttavat valinnassa.',
  appStack:
    'Tehty Vitellä, Reactilla ja TypeScriptillä; Vitest, localStorage ja FI/EN-i18n.',
  email: 'Sähköposti',
  password: 'Salasana',
  loginButton: 'Kirjaudu',
  loginFailed: 'Väärä sähköposti tai salasana.',
  demoCredentials: (email, password) => `Demotunnukset: ${email} / ${password}`,
  dayShifts: (date) => `Päivän vuorot ${date}`,
  resetDemo: 'Nollaa demodata',
  resetConfirm: 'Palautetaanko demodata alkutilaan? Tehdyt muutokset poistuvat.',
  logOut: 'Kirjaudu ulos',
  languageToggle: 'EN',
  warnings: 'Varoitukset',
  uncoveredHeading: (count) => `Kattamattomat vuorot (${count})`,
  uncoveredHint: 'Valitse sijainen. Ehdotukset päivittyvät jokaisen vahvistuksen jälkeen.',
  cleanersHeading: 'Siivoajat',
  absent: 'Poissa',
  markAbsent: 'Merkitse poissaolevaksi',
  hours: (worked, max) => `Tunnit ${worked} / ${max} h`,
  markDone: 'Merkitse valmiiksi',
  chooseSubstitute: 'Valitse sijainen',
  confirmAssign: 'Vahvista',
  noSubstituteAvailable: 'Ei sopivaa sijaista',
  delayShiftLater: (minutes) => `Siirrä myöhemmäksi (+${minutes} min)`,
  delayShiftHint: 'Siivoajilla on vielä tunteja jäljellä — kokeile siirtää vuoroa myöhemmäksi.',
  noShifts: 'Ei vuoroja.',
  substituteNote: (original) => `Sijainen (alun perin ${original})`,
  originally: (name) => `alun perin ${name}`,
  bestChoice: 'Paras valinta',
  remaining: (amount) => `jäljelle ${amount}`,
  confirmSubstitute: 'Vahvista sijainen',
  notSuitable: (count) => `Ei sovi (${count})`,
  whyNotSuitable: (count) => `Miksi ei sovi (${count})`,
  suitableCount: (count) => `Sopivia sijaisia: ${count}.`,
  noSuitable: (site, start, end) => `Ei sopivaa sijaista kohteeseen ${site} (${start}–${end}).`,
  freeAt: (start, end) => `Vapaa klo ${start}–${end}.`,
  hasKey: (site) => `Avain kohteeseen ${site} löytyy.`,
  noKeyNeeded: 'Kohde ei vaadi avainta.',
  sameArea: (area) => `Sama alue (${area}).`,
  differentArea: (cleanerArea, siteArea) => `Eri alue (${cleanerArea}), kohde on ${siteArea}.`,
  hoursLeft: (amount) => `Päivän tunteja jää jäljelle ${amount}.`,
  tightTravel: (gapMinutes, fromArea, toArea) =>
    `Tiukka siirtymä: ${gapMinutes} min (${fromArea} → ${toArea}).`,
  notUsualSite: (site) => `Ei vakio kohde (${site}).`,
  overlap: (cleaner, aStart, aEnd, bStart, bEnd) =>
    `${cleaner}: vuorot ${aStart}–${aEnd} ja ${bStart}–${bEnd} menevät päällekkäin.`,
  overtime: (cleaner, worked, max) =>
    `${cleaner}: ${worked} ylittää päivän enimmäismäärän ${max} h.`,
  statusLabels: {
    planned: 'Suunniteltu',
    done: 'Valmis',
    uncovered: 'Kattamatta',
  },
}

const en: Messages = {
  brand: 'Kotova',
  appTitle: 'Kotova shift cover demo',
  loginIntro: 'Sign in to see today’s shifts.',
  appPurpose:
    'When a cleaner calls in sick, the demo ranks substitutes by area and free hours — soft warnings (e.g. not a usual site) help with the choice.',
  appStack: 'Built with Vite, React, and TypeScript; Vitest, localStorage, and FI/EN i18n.',
  email: 'Email',
  password: 'Password',
  loginButton: 'Sign in',
  loginFailed: 'Wrong email or password.',
  demoCredentials: (email, password) => `Demo credentials: ${email} / ${password}`,
  dayShifts: (date) => `Shifts for ${date}`,
  resetDemo: 'Reset demo data',
  resetConfirm: 'Reset demo data to the starting state? Your changes will be lost.',
  logOut: 'Sign out',
  languageToggle: 'FI',
  warnings: 'Warnings',
  uncoveredHeading: (count) => `Uncovered shifts (${count})`,
  uncoveredHint: 'Pick a substitute. Suggestions update after each confirmation.',
  cleanersHeading: 'Cleaners',
  absent: 'Absent',
  markAbsent: 'Mark as absent',
  hours: (worked, max) => `Hours ${worked} / ${max} h`,
  markDone: 'Mark as done',
  chooseSubstitute: 'Choose substitute',
  confirmAssign: 'Confirm',
  noSubstituteAvailable: 'No suitable substitute',
  delayShiftLater: (minutes) => `Move later (+${minutes} min)`,
  delayShiftHint: 'Cleaners still have hours left — try moving the shift later.',
  noShifts: 'No shifts.',
  substituteNote: (original) => `Substitute (originally ${original})`,
  originally: (name) => `originally ${name}`,
  bestChoice: 'Best match',
  remaining: (amount) => `${amount} left`,
  confirmSubstitute: 'Confirm substitute',
  notSuitable: (count) => `Not suitable (${count})`,
  whyNotSuitable: (count) => `Why not suitable (${count})`,
  suitableCount: (count) => `Suitable substitutes: ${count}.`,
  noSuitable: (site, start, end) => `No suitable substitute for ${site} (${start}–${end}).`,
  freeAt: (start, end) => `Free ${start}–${end}.`,
  hasKey: (site) => `Has the key for ${site}.`,
  noKeyNeeded: 'Site does not require a key.',
  sameArea: (area) => `Same area (${area}).`,
  differentArea: (cleanerArea, siteArea) => `Different area (${cleanerArea}), site is ${siteArea}.`,
  hoursLeft: (amount) => `${amount} remaining of the daily limit.`,
  tightTravel: (gapMinutes, fromArea, toArea) =>
    `Tight travel: ${gapMinutes} min (${fromArea} → ${toArea}).`,
  notUsualSite: (site) => `Not a usual site (${site}).`,
  overlap: (cleaner, aStart, aEnd, bStart, bEnd) =>
    `${cleaner}: shifts ${aStart}–${aEnd} and ${bStart}–${bEnd} overlap.`,
  overtime: (cleaner, worked, max) =>
    `${cleaner}: ${worked} exceeds the daily limit of ${max} h.`,
  statusLabels: {
    planned: 'Planned',
    done: 'Done',
    uncovered: 'Uncovered',
  },
}

export const messages: Record<Locale, Messages> = { fi, en }

export const DEFAULT_LOCALE: Locale = 'fi'

export const getMessages = (locale: Locale): Messages => messages[locale]

/** 2026-12-07 -> fi: 7.12.2026, en: 7 Dec 2026 */
export const formatDate = (isoDate: string, locale: Locale = DEFAULT_LOCALE): string => {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (locale === 'en') {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return `${day} ${months[month - 1]} ${year}`
  }
  return `${day}.${month}.${year}`
}
