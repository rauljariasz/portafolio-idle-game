import { describe, expect, it } from 'vitest'
import { cvFor } from './cv'
import { projectsFor } from './projects'

describe('Spanish content', () => {
  it('translates the CV text but keeps the real skills and structure identical', () => {
    const en = cvFor('en')
    const es = cvFor('es')
    expect(es.profile.name).toBe(en.profile.name)
    expect(es.profile.linkedin).toBe(en.profile.linkedin)
    expect(es.profile.summary).not.toBe(en.profile.summary)
    expect(es.skillGroups.map((g) => g.skills)).toEqual(en.skillGroups.map((g) => g.skills))
    expect(es.skillGroups.map((g) => g.title)).not.toEqual(en.skillGroups.map((g) => g.title))
    expect(es.experience.map((j) => [j.highlights.length, j.stack])).toEqual(en.experience.map((j) => [j.highlights.length, j.stack]))
  })

  it('translates every project and keeps ids, unlock rules and stacks', () => {
    const en = projectsFor('en')
    const es = projectsFor('es')
    expect(es.map((p) => [p.id, p.requirement, p.stack])).toEqual(en.map((p) => [p.id, p.requirement, p.stack]))
    es.forEach((project, i) => {
      expect(project.summary).not.toBe(en[i]?.summary)
      expect(project.highlights).toHaveLength(en[i]?.highlights.length ?? -1)
    })
  })

  it('never publishes links or phone numbers in Spanish either', () => {
    const text = JSON.stringify([projectsFor('es'), cvFor('es').experience])
    expect(text).not.toMatch(/https?:\/\//)
    expect(text).not.toMatch(/\+?\d[\d\s-]{8,}\d/)
  })
})
