export const DEMO_EMAIL = 'demo@demo.fi'
export const DEMO_PASSWORD = 'demo'

export const isValidLogin = (email: string, password: string): boolean =>
  email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD
