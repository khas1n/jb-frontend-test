import { describe, expect, it } from 'vitest'

import { getLetterLook, getRingPlace } from './ring-geometry'

const RING = { radius: 190, tilt: 0 }

describe('when all opinions form one ring around the cube', () => {
  it('shows the letters in front upright and larger, so they can be read', () => {
    const { matrix, x, y, depth } = getRingPlace({ ...RING, turn: 0 })
    expect(depth).toBe(1)
    expect(x).toBeCloseTo(0)
    expect(y).toBeGreaterThan(0)
    expect(matrix[0]).toBeGreaterThan(1)
    expect(matrix[1]).toBeCloseTo(0)
  })

  it('shows the inside of the ring at the back, so the letters are mirrored and smaller', () => {
    const { matrix, depth } = getRingPlace({ ...RING, turn: 0.5 })
    expect(depth).toBe(-1)
    expect(matrix[0]).toBeLessThan(0)
    expect(matrix[3]).toBeLessThan(1)
  })

  it('reads from left to right in front', () => {
    expect(getRingPlace({ ...RING, turn: 0.05 }).x).toBeGreaterThan(getRingPlace({ ...RING, turn: 0 }).x)
  })
})

const HOME = { x: -80, y: -60, scale: 0.5, opacity: 1 }
const ON_RING = { turn: 0, radius: 190, tilt: 0, scale: 0.6, lineShift: 0 }
const FRONT = { home: HOME, ring: ON_RING, light: 1 }
const BACK = { ...FRONT, ring: { ...ON_RING, turn: 0.45 } }

describe('when a letter moves from the design to the ring', () => {
  it('starts exactly in its place in the design, so nothing jumps', () => {
    const { matrix, opacity } = getLetterLook({ ...FRONT, arrived: 0 })
    expect(matrix).toEqual([0.5, 0, 0, 0.5, -80, -60])
    expect(opacity).toBe(1)
  })

  it('ends in front of the cube, fully visible', () => {
    const { matrix, opacity, isBehind } = getLetterLook({ ...FRONT, arrived: 1 })
    expect(matrix[4]).toBeCloseTo(0)
    expect(opacity).toBe(1)
    expect(isBehind).toBe(false)
  })

  it('is invisible halfway to the back, where it would be crushed', () => {
    expect(getLetterLook({ ...BACK, arrived: 0.5 }).opacity).toBe(0)
    expect(getLetterLook({ ...BACK, arrived: 1 }).isBehind).toBe(true)
  })
})

describe('when the ring turns', () => {
  it('dims the opinions that are not in front, so only one asks to be read', () => {
    const lit = getLetterLook({ ...FRONT, arrived: 1 }).opacity
    expect(getLetterLook({ ...FRONT, light: 0, arrived: 1 }).opacity).toBeLessThan(lit / 2)
  })

  it('hides a letter that waits for its turn', () => {
    expect(getLetterLook({ ...FRONT, ring: { ...ON_RING, turn: 0.6 }, arrived: 1 }).opacity).toBe(0)
  })
})
