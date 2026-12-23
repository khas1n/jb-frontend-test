import { describe, expect, it } from 'vitest'

import { findBeats, getSway } from './speech'

const TEXT = 'I will ask you a handful of meaningful questions.'

describe('when the cube reads a text', () => {
  it('never pauses in the middle of a word', () => {
    for (const end of findBeats(TEXT)) expect(TEXT[end] ?? ' ').toBe(' ')
  })

  it('keeps speaking until the last word, also when the text is very short', () => {
    expect(findBeats(TEXT).at(-1)).toBe(TEXT.length)
    expect(findBeats('Hi')).toEqual([2])
  })
})

describe('when the cube moves with its speech', () => {
  it('sways to the other side with every beat', () => {
    expect(getSway({ beats: [10, 30], character: 5 })).toBeCloseTo(1)
    expect(getSway({ beats: [10, 30], character: 10 })).toBeCloseTo(0)
    expect(getSway({ beats: [10, 30], character: 20 })).toBeCloseTo(-1)
  })

  it('rests before and after the text', () => {
    expect(getSway({ beats: [10, 30], character: -1 })).toBe(0)
    expect(getSway({ beats: [10, 30], character: 30 })).toBe(0)
  })
})
