import { describe, expect, it } from 'vitest'
import { sessionsFor } from './workScript'

describe('monitor script', () => {
  it('translates what Raul and Claude say, but keeps tool calls and code as they are', () => {
    const en = sessionsFor('en')
    const es = sessionsFor('es')
    expect(es).toHaveLength(en.length)
    es.forEach((session, i) => {
      const original = en[i]!
      expect(session.code).toEqual(original.code)
      expect(session.lines.map((l) => l.kind)).toEqual(original.lines.map((l) => l.kind))
      session.lines.forEach((line, j) => {
        if (line.kind === 'tool') expect(line).toEqual(original.lines[j])
        else expect(line.text).not.toBe(original.lines[j]?.text)
      })
    })
  })
})
