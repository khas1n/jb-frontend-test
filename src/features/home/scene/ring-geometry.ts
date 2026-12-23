import { gsap } from 'gsap'

/** From 0, seen exactly from the side, to 1, seen from above. */
const ELEVATION = 0.15
const PERSPECTIVE = 0.2
/** Works like a magnifying glass: 0.5 makes the front half as large again. */
const MAGNIFIER = 0.15

interface RingPlaceOptions {
  /** 0 is the front, and a letter further to the right has a higher turn. */
  turn: number
  radius: number
  /** In radians. */
  tilt: number
}

export interface RingPlace {
  /** The first four numbers of a CSS matrix. */
  matrix: [number, number, number, number]
  /** Measured from the center of the ring. */
  x: number
  y: number
  /** From -1, at the back, to 1, at the front. */
  depth: number
}

/** Places a letter as if it were printed on a glass cylinder, so at the back it is mirrored. */
export function getRingPlace({ turn, radius, tilt }: RingPlaceOptions): RingPlace {
  const evenAngle = turn * Math.PI * 2
  // Spreads the front out as much as it magnifies, so large letters do not overlap.
  const angle = evenAngle + MAGNIFIER * Math.sin(evenAngle)
  const depth = Math.cos(angle)
  const near = 1 / (1 - depth * PERSPECTIVE)
  const size = near * (1 + MAGNIFIER * Math.cos(evenAngle))

  const flatX = Math.sin(angle) * radius * near
  const flatY = depth * ELEVATION * radius * near
  const writingX = depth * size
  const writingY = -Math.sin(angle) * ELEVATION * size
  const height = Math.sqrt(1 - ELEVATION ** 2) * size

  const cos = Math.cos(tilt)
  const sin = Math.sin(tilt)
  return {
    matrix: [writingX * cos - writingY * sin, writingX * sin + writingY * cos, -height * sin, height * cos],
    x: flatX * cos - flatY * sin,
    y: flatX * sin + flatY * cos,
    depth,
  }
}

/** From the back to the front in equal steps. Hidden at the sides, where the letters are too narrow to read. */
const DEPTH_OPACITIES = [1, 1, 0.8, 0.2, 0, 0.3, 0.9, 1, 1]
const getDepthOpacity = gsap.utils.interpolate(DEPTH_OPACITIES)
const QUIET_OPACITY = 0.2

interface LetterJourneyOptions {
  /** From 0, at home in the design, to 1, on the ring. */
  arrived: number
  home: { x: number; y: number; scale: number; opacity: number }
  ring: { turn: number; radius: number; tilt: number; scale: number; lineShift: number }
  /** How strongly the opinion of this letter is lit, from 0 to 1. */
  light: number
}

/** The six numbers of a canvas transform. */
export type LetterMatrix = [number, number, number, number, number, number]

interface LetterLook {
  matrix: LetterMatrix
  opacity: number
  /** From 0, the left of the ring, to 1, the right. */
  side: number
  isBehind: boolean
}

const mix = gsap.utils.interpolate

/** Every letter has two places: its home in the design and its place on the ring. This is the way between them. */
export function getLetterLook({ arrived, home, ring, light }: LetterJourneyOptions): LetterLook {
  const { radius, tilt, scale, lineShift } = ring
  // The text can be longer than the ring, and then its last letters wait at the back for their turn.
  const isWaiting = Math.abs(ring.turn) > 0.5
  const { matrix, x, y, depth } = getRingPlace({ turn: gsap.utils.clamp(-0.5, 0.5, ring.turn), radius, tilt })
  const [a, b, c, d] = matrix

  const atHome: LetterMatrix = [home.scale, 0, 0, home.scale, home.x, home.y]
  const onRing = [a * scale, b * scale, c * scale, d * scale, x + c * lineShift, y + d * lineShift]
  const ringOpacity = isWaiting ? 0 : getDepthOpacity((depth + 1) / 2) * mix(QUIET_OPACITY, 1, light)
  // A letter on its way to the back turns into its mirror image, so it is invisible while it is flat.
  const flipOpacity = depth < 0 ? Math.abs(1 - 2 * arrived) : 1

  return {
    matrix: atHome.map((from, index) => mix(from, onRing[index] ?? from, arrived)) as LetterMatrix,
    opacity: mix(home.opacity, ringOpacity, arrived) * flipOpacity,
    side: (x / radius + 1) / 2,
    isBehind: arrived > 0.5 && depth < 0,
  }
}
