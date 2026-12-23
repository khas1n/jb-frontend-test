import type { LetterMatrix, RingPlace } from './ring-geometry'
import { getRingPlace } from './ring-geometry'

/** In pixels. The letters are measured at this size, and every matrix starts from it. */
export const LETTER_SIZE = 24
/** Also on a screen with fewer pixels, because letters that are drawn as pictures get soft edges there. */
const PIXEL_RATIO = 2
const PICTURE_SCALE = 3
const SHADOW_BLUR = 5
/** In pixels. A picture that is made smaller looks thinner than real text. */
const EXTRA_WEIGHT = 0.6
/** In parts of the height of a letter, from the middle of the band to its edge. */
const BAND_REACH = 1.7
/** The room of one letter in the picture, in em. */
const CELL = 1.5
/** From ice blue to lilac, the light of the cube. */
const HUE = { start: 196, range: 72, steps: 12 }
const BAND_SAMPLES = 60

interface SetUpOptions {
  width: number
  height: number
  text: string
  /** The element whose font the letters have. */
  fontSource: HTMLElement
}

interface DrawLetterOptions {
  letter: string
  matrix: LetterMatrix
  opacity: number
  /** From 0, white, to 1, in the light of the cube. */
  lit: number
  /** From 0, the left of the ring, to 1, the right. It decides the colour. */
  side: number
  isBehind: boolean
}

interface DrawBandOptions {
  radius: number
  tilt: number
  letterHeight: number
  /** From 0 to 1. The band opens from a thin line. */
  opened: number
}

interface RingCanvas {
  setUp: (options: SetUpOptions) => void
  /** The width of a letter at LETTER_SIZE. */
  getLetterWidth: (letter: string) => number
  clear: () => void
  drawBand: (options: DrawBandOptions) => void
  drawLetter: (options: DrawLetterOptions) => void
}

/** Two canvases, one behind the cube and one in front. Each letter is a ready picture, so a phone draws them fast. */
export function createRingCanvas(ring: HTMLElement): RingCanvas {
  const [back, front] = Array.from(ring.querySelectorAll('canvas'), (canvas) => canvas.getContext('2d'))
  const picture = document.createElement('canvas')
  const pictureContext = picture.getContext('2d')
  const styles = getComputedStyle(ring)
  const cell = CELL * LETTER_SIZE
  let columns = new Map<string, number>()
  let widths = new Map<string, number>()
  let size = { width: 0, height: 0 }

  const setUp = ({ width, height, text, fontSource }: SetUpOptions) => {
    if (!pictureContext) return
    size = { width, height }
    for (const context of [back, front]) {
      if (!context) continue
      context.canvas.width = width * PIXEL_RATIO
      context.canvas.height = height * PIXEL_RATIO
      context.canvas.style.width = `${width}px`
      context.canvas.style.height = `${height}px`
    }

    const letters = [...new Set(text)]
    columns = new Map(letters.map((letter, index) => [letter, index]))
    picture.width = letters.length * cell * PICTURE_SCALE
    picture.height = (HUE.steps + 1) * cell * PICTURE_SCALE

    const { fontWeight, fontFamily, fontSize, letterSpacing } = getComputedStyle(fontSource)
    const tracking = (parseFloat(letterSpacing) || 0) * (LETTER_SIZE / parseFloat(fontSize))
    pictureContext.scale(PICTURE_SCALE, PICTURE_SCALE)
    pictureContext.font = `${fontWeight} ${LETTER_SIZE}px ${fontFamily}`
    pictureContext.textAlign = 'center'
    widths = new Map(letters.map((letter) => [letter, pictureContext.measureText(letter).width + tracking]))

    const { fontBoundingBoxAscent, fontBoundingBoxDescent } = pictureContext.measureText(text)
    const baseline = cell / 2 + (fontBoundingBoxAscent - fontBoundingBoxDescent) / 2
    pictureContext.shadowBlur = SHADOW_BLUR * PICTURE_SCALE
    pictureContext.lineWidth = EXTRA_WEIGHT
    for (let row = 0; row <= HUE.steps; row++) {
      const hue = HUE.start + ((row - 1) / (HUE.steps - 1)) * HUE.range
      pictureContext.fillStyle = row === 0 ? 'rgb(250 250 250)' : `hsl(${hue} 100% 89%)`
      pictureContext.strokeStyle = pictureContext.fillStyle
      // Only the white letters lie on the light cube, on their way to the band. In the picture, because a shadow is slow.
      const isOnCube = row === 0
      pictureContext.shadowColor = isOnCube ? 'rgb(12 13 40 / 60%)' : 'transparent'
      letters.forEach((letter, column) => {
        if (isOnCube) pictureContext.strokeText(letter, (column + 0.5) * cell, row * cell + baseline)
        pictureContext.fillText(letter, (column + 0.5) * cell, row * cell + baseline)
      })
    }
  }

  const clear = () => {
    for (const context of [back, front]) {
      context?.setTransform(1, 0, 0, 1, 0, 0)
      context?.clearRect(0, 0, context.canvas.width, context.canvas.height)
    }
  }

  const drawBand = ({ radius, tilt, letterHeight, opened }: DrawBandOptions) => {
    if (!back || !front) return
    const reach = BAND_REACH * letterHeight * opened
    const trace = (places: RingPlace[]) => {
      const path = new Path2D()
      for (const { matrix, x, y } of places) path.lineTo(x - matrix[2] * reach, y - matrix[3] * reach)
      for (const { matrix, x, y } of places.toReversed()) path.lineTo(x + matrix[2] * reach, y + matrix[3] * reach)
      path.closePath()
      return path
    }

    // Starts at the back, so each half is one unbroken piece.
    const places = Array.from({ length: BAND_SAMPLES + 1 }, (_, index) =>
      getRingPlace({ turn: index / BAND_SAMPLES - 0.5, radius, tilt }),
    )
    const start = places.findIndex(({ depth }) => depth >= 0)
    const end = places.findLastIndex(({ depth }) => depth >= 0)
    const { width, height } = size

    for (const context of [back, front]) {
      context.setTransform(PIXEL_RATIO, 0, 0, PIXEL_RATIO, (width / 2) * PIXEL_RATIO, (height / 2) * PIXEL_RATIO)
      context.fillStyle = styles.getPropertyValue('--color-glass')
    }
    back.globalAlpha = opened * 0.5
    back.fill(trace([...places.slice(end), ...places.slice(1, start + 1)]))

    const frontPath = trace(places.slice(start, end + 1))
    const edge = front.createLinearGradient(-radius, 0, radius, 0)
    edge.addColorStop(0, 'transparent')
    edge.addColorStop(0.3, styles.getPropertyValue('--color-ice'))
    edge.addColorStop(0.7, styles.getPropertyValue('--color-accent'))
    edge.addColorStop(1, 'transparent')
    front.globalAlpha = opened
    front.strokeStyle = edge
    front.fill(frontPath)
    front.stroke(frontPath)
  }

  const drawLetter = ({ letter, matrix, opacity, lit, side, isBehind }: DrawLetterOptions) => {
    const context = isBehind ? back : front
    const column = columns.get(letter)
    if (!context || column === undefined) return

    const { width, height } = size
    const [a, b, c, d, x, y] = matrix
    context.setTransform(
      a * PIXEL_RATIO,
      b * PIXEL_RATIO,
      c * PIXEL_RATIO,
      d * PIXEL_RATIO,
      (x + width / 2) * PIXEL_RATIO,
      (y + height / 2) * PIXEL_RATIO,
    )

    const step = cell * PICTURE_SCALE
    const paint = (row: number) =>
      context.drawImage(picture, column * step, row * step, step, step, -cell / 2, -cell / 2, cell, cell)
    if (lit < 1) {
      context.globalAlpha = opacity * (1 - lit)
      paint(0)
    }
    if (lit > 0) {
      context.globalAlpha = opacity * lit
      paint(1 + Math.round(Math.max(0, Math.min(1, side)) * (HUE.steps - 1)))
    }
  }

  return { setUp, getLetterWidth: (letter) => widths.get(letter) ?? 0, clear, drawBand, drawLetter }
}
