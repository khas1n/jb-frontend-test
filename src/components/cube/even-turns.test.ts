import { describe, expect, it } from 'vitest'

import { evenTurns } from './even-turns'

describe('when the page turns the cube', () => {
  it.each([0, 0.5, 1, 2])('still shows the cube at %d turns', (turns) => {
    expect(evenTurns(turns)).toBeCloseTo(turns)
  })

  it('moves at once, although the Lottie file starts slowly', () => {
    expect(evenTurns(0.1)).toBeGreaterThan(0.3)
  })
})
