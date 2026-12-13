import type { FamilyMemberId } from '../../world/family'

/** How a blocky person is dressed and styled. Colors are taken from the reference photos. */
export interface Look {
  /** Overall size: 1 is an adult man. */
  scale: number
  /** Kids get proportionally bigger heads. */
  headScale: number
  skin: string
  brows: string
  mouth: string
  hair: 'fade-quiff' | 'short' | 'cap-back' | 'long-wavy' | 'pigtails-bow'
  hairColor: string
  /** Shaved sides of a fade. */
  fade?: string
  /** Cap or bow color. */
  accent?: string
  /** Frame color. */
  glasses?: string
  top: { color: string; sleeves: 'short' | 'long'; collar?: string }
  /** Crop top showing a strip of skin above the waistband. */
  midriff?: boolean
  bottom: { kind: 'pants'; color: string } | { kind: 'dress'; color: string; legs: string }
  shoes: string
  bag?: string
}

const HAIR = '#151112'
const SKIN_RAUL = '#d6a27c'
const SKIN_FAMILY = '#d9a882'

export const RAUL_LOOK: Look = {
  scale: 1,
  headScale: 1,
  skin: SKIN_RAUL,
  brows: '#1b1414',
  mouth: '#b9756a',
  hair: 'fade-quiff',
  hairColor: HAIR,
  fade: '#6b5244',
  top: { color: '#1d2224', sleeves: 'short' },
  bottom: { kind: 'pants', color: '#34405a' },
  shoes: '#e8e8e8',
}

export const FAMILY_LOOKS: Record<FamilyMemberId, Look> = {
  partner: {
    scale: 0.9,
    headScale: 1.02,
    skin: SKIN_FAMILY,
    brows: '#241818',
    mouth: '#c2456a',
    hair: 'long-wavy',
    hairColor: HAIR,
    glasses: '#b08a5a',
    top: { color: '#17181c', sleeves: 'short' },
    midriff: true,
    bottom: { kind: 'pants', color: '#17181c' },
    shoes: '#17181c',
    bag: '#f2f0ea',
  },
  'older-son': {
    scale: 0.7,
    headScale: 1.18,
    skin: SKIN_FAMILY,
    brows: '#2b1d16',
    mouth: '#b9756a',
    hair: 'short',
    hairColor: '#2a1d17',
    top: { color: '#9a9ea6', sleeves: 'short', collar: '#6e737c' },
    bottom: { kind: 'pants', color: '#22252c' },
    shoes: '#1b1b1f',
  },
  'middle-son': {
    scale: 0.64,
    headScale: 1.22,
    skin: SKIN_FAMILY,
    brows: '#2b1d16',
    mouth: '#b9756a',
    hair: 'cap-back',
    hairColor: '#2a1d17',
    accent: '#d3262e',
    top: { color: '#d3262e', sleeves: 'short', collar: '#ffffff' },
    bottom: { kind: 'pants', color: '#141417' },
    shoes: '#141417',
  },
  daughter: {
    scale: 0.56,
    headScale: 1.28,
    skin: SKIN_FAMILY,
    brows: '#2b1d16',
    mouth: '#c96a78',
    hair: 'pigtails-bow',
    hairColor: '#1d1414',
    accent: '#b58ae6',
    top: { color: '#cdb3f2', sleeves: 'short' },
    bottom: { kind: 'dress', color: '#cdb3f2', legs: '#f4f4f4' },
    shoes: '#f4f4f4',
  },
}
