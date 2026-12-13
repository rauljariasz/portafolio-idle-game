import { describe, expect, it } from 'vitest'
import { initialLocale } from './initialLocale'

describe('initial language', () => {
  it('keeps the language the visitor chose before', () => {
    expect(initialLocale('en', ['es-VE'])).toBe('en')
    expect(initialLocale('es', ['en-US'])).toBe('es')
  })

  it('follows a Spanish browser on the first visit, English otherwise', () => {
    expect(initialLocale(null, ['es-VE', 'en'])).toBe('es')
    expect(initialLocale(null, ['ES'])).toBe('es')
    expect(initialLocale(null, ['en-US', 'es'])).toBe('en')
    expect(initialLocale(null, [])).toBe('en')
  })

  it('ignores a corrupt saved value', () => {
    expect(initialLocale('fr', ['es'])).toBe('es')
  })
})
