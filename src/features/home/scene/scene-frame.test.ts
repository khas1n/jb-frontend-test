import { describe, expect, it } from 'vitest'

import { getHiddenAmount, getStory, INTRO_GATHERED } from './scene-frame'

const ORDERS = [0, 0.25, 0.5, 0.75, 1]

describe('when the home page opens', () => {
  it.each([0, 1])('has every opinion in its place at the start and the end: %i', (introProgress) => {
    ORDERS.forEach((order) => expect(getHiddenAmount({ introProgress, order })).toBeCloseTo(0))
  })

  it('has every opinion behind the cube when it starts to speak', () => {
    ORDERS.forEach((order) => expect(getHiddenAmount({ introProgress: INTRO_GATHERED, order })).toBeCloseTo(1))
  })

  it('reveals the first opinion first', () => {
    const first = getHiddenAmount({ introProgress: 0.5, order: 0 })
    const last = getHiddenAmount({ introProgress: 0.5, order: 1 })
    expect(first).toBeLessThan(last)
  })
})

describe('when the visitor scrolls down the home page', () => {
  it.each([0, 1])('has the title in full light at the top and the bottom: %i', (scroll) => {
    expect(getStory(scroll).listening).toBe(0)
  })

  it('turns the ring only when it is ready, so the first opinion is in front when it can be read', () => {
    const steps = Array.from({ length: 101 }, (_, step) => getStory(step / 100))
    steps.filter(({ formed }) => formed < 1).forEach(({ turned }) => expect(turned).toBe(0))
  })

  it('gives every opinion the same distance, so the rhythm never changes', () => {
    const getTurn = (from: number) => getStory(from + 0.2).turned - getStory(from).turned
    expect(getTurn(0.2)).toBeCloseTo(getTurn(0.8))
  })

  it('lights up the cube before the button', () => {
    const { burst, handover } = getStory(0.9)
    expect(burst).toBeGreaterThan(handover)
  })

  it('ends with the ring around the cube, the last opinion in front and everything lit', () => {
    expect(getStory(1)).toEqual({ formed: 1, turned: 1, listening: 0, burst: 1, handover: 1 })
  })
})
