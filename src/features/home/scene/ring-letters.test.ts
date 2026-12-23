import { describe, expect, it } from 'vitest'

import type { Word } from './ring-letters'
import { layOutRingText } from './ring-letters'

const LETTER_WIDTH = 0.01
const MIN_SPACE = 0.03

const toWords = (text: string): Word[] =>
  text.split(' ').map((word) => Array.from(word, (letter) => ({ letter, homeX: 0, homeY: 0, fontSize: 12 })))

const layOut = (texts: string[]) =>
  layOutRingText({ opinions: texts.map(toWords), getLetterWidth: () => LETTER_WIDTH, minSpace: MIN_SPACE })

const SHORT = 'short one'
const LONG = 'this opinion is really much too long for one line'

describe('when the opinions get their places on the ring', () => {
  it('keeps a short opinion on one line in the middle of the band', () => {
    const { letters } = layOut([SHORT])
    expect(letters.map(({ lineOffset }) => lineOffset)).toEqual(letters.map(() => 0))
  })

  it('breaks a long opinion into two lines, so no word ends up at the narrow sides', () => {
    const { letters, opinionPlaces } = layOut([LONG])
    expect(new Set(letters.map(({ lineOffset }) => lineOffset)).size).toBe(2)
    expect(opinionPlaces[0]?.halfWidth).toBeLessThan((LONG.length * LETTER_WIDTH) / 3)
  })

  it('keeps every letter of the text, in the order in which it is read', () => {
    const { letters } = layOut([SHORT, LONG])
    expect(letters.map(({ letter }) => letter).join('')).toBe(`${SHORT}${LONG}`.replaceAll(' ', ''))
  })

  it('fills the whole ring with equal spaces when the opinions are short', () => {
    const { opinionPlaces, length } = layOut([SHORT, SHORT, SHORT])
    const [first, second, third] = opinionPlaces.map(({ middle }) => middle)
    expect(length).toBeCloseTo(1)
    expect((second ?? 0) - (first ?? 0)).toBeCloseTo((third ?? 0) - (second ?? 0))
  })

  it('makes the text longer than the ring instead of pushing many opinions together', () => {
    const { opinionPlaces, length } = layOut(Array.from({ length: 12 }, () => SHORT))
    const [first, second] = opinionPlaces
    expect(length).toBeGreaterThan(1)
    expect((second?.middle ?? 0) - (first?.middle ?? 0)).toBeCloseTo(SHORT.length * LETTER_WIDTH + MIN_SPACE)
  })
})
