import { describe, expect, it } from 'vitest'
import { isValidLogin } from './auth'

describe('isValidLogin', () => {
  it('accepts the demo account', () => {
    expect(isValidLogin('demo@demo.fi', 'demo')).toBe(true)
    expect(isValidLogin('  Demo@Demo.fi ', 'demo')).toBe(true)
  })

  it('rejects a wrong email or password', () => {
    expect(isValidLogin('muu@demo.fi', 'demo')).toBe(false)
    expect(isValidLogin('demo@demo.fi', 'väärä')).toBe(false)
  })
})
