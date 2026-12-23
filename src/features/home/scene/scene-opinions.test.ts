import { describe, expect, it } from 'vitest'

import { getHiddenPlace } from './scene-opinions'

const FROM_MIDDLE = 200

describe.each([190, 290, 350])('when the opinions hide behind a cube of %ipx high', (cubeHeight) => {
  it.each([
    { side: -1, width: 480 },
    { side: 1, width: 210 },
  ])('shows nothing of a text of $width px on side $side', ({ side, width }) => {
    const opinion = { width, centerX: side * (FROM_MIDDLE + width / 2), centerY: 100 }
    const { x, scale } = getHiddenPlace({ opinion, cubeHeight, isWide: true })

    const nearEdge = side * FROM_MIDDLE + x
    const farEdge = nearEdge + side * width * scale
    const halfCube = (cubeHeight * 274) / 290 / 2
    expect(nearEdge + farEdge).toBeCloseTo(0)
    expect(Math.abs(farEdge)).toBeLessThan(halfCube)
  })
})
