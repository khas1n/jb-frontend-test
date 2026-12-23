import { gsap } from 'gsap'

import { createRingCanvas, LETTER_SIZE } from './ring-canvas'
import { getLetterLook, getRingPlace } from './ring-geometry'
import type { RingText } from './ring-letters'
import { findLetterHomes, layOutRingText } from './ring-letters'
import type { SceneFrame } from './scene-frame'
import { getSmoothProgress } from './scene-frame'
import type { Opinion } from './scene-opinions'
import { getOpinionOffset } from './scene-opinions'

/** Between two opinions, in em. */
const OPINION_SPACE = 3
/** In front, in parts of the height of the cube. */
const LETTER_HEIGHT = 0.08
const FRONT_SCALE = getRingPlace({ turn: 0, radius: 1, tilt: 0 }).matrix[0]
const RADIUS = { inScreenWidths: 0.46, inCubeHeights: 0.82 }
/** In radians. A fast scroll leans the ring over. */
const TILT = { rest: -0.05, breath: 0.015, speed: -0.1 }
/** In turns, how close an opinion comes to the front before it is fully lit. */
const LIGHT_REACH = 0.12
/** The same as --color-text-quiet, the colour of the opinions on a large screen. */
const WIDE_OPACITY = 0.78
/** How much later the last opinion leaves its place than the first one. */
const STAGGER = 0.5

interface OpinionRingOptions {
  ring: HTMLElement
  list: HTMLElement
  opinions: Opinion[]
}

interface DrawRingOptions {
  frame: SceneFrame
  /** How fast the visitor scrolls, from 0 to 1. */
  speed: number
}

interface OpinionRing {
  measure: () => void
  draw: (options: DrawRingOptions) => void
}

/** The opinions move from their places in the design onto a band around the cube, and the scroll turns it. */
export function createOpinionRing({ ring, list, opinions }: OpinionRingOptions): OpinionRing {
  const canvas = createRingCanvas(ring)
  let text: RingText = { letters: [], opinionPlaces: [], length: 1 }
  let radius = 0
  let ringScale = 1

  const measure = () => {
    canvas.setUp({
      width: document.documentElement.clientWidth,
      height: list.offsetHeight * 1.2,
      text: `${list.textContent} `,
      fontSource: list,
    })
    radius = Math.min(window.innerWidth * RADIUS.inScreenWidths, list.offsetHeight * RADIUS.inCubeHeights)
    ringScale = (list.offsetHeight * LETTER_HEIGHT) / LETTER_SIZE / FRONT_SCALE

    const toTurns = (width: number) => (width * ringScale) / (radius * 2 * Math.PI)
    text = layOutRingText({
      opinions: opinions.map((opinion) => findLetterHomes({ opinion, list })),
      getLetterWidth: (letter) => toTurns(canvas.getLetterWidth(letter)),
      minSpace: toTurns(OPINION_SPACE * LETTER_SIZE),
    })
  }

  const draw = ({ frame, speed }: DrawRingOptions) => {
    const { time, isWide, hiddenAmounts, formed, turned } = frame
    ring.toggleAttribute('data-formed', formed > 0)
    if (formed === 0) return

    const tilt = TILT.rest + Math.sin(time) * TILT.breath + speed * TILT.speed
    // Only the scroll moves the ring, and each opinion takes the same distance.
    const middles = text.opinionPlaces.map(({ middle }) => middle)
    const front = gsap.utils.interpolate(middles, turned)
    const getTurnFromFront = (place: number) => gsap.utils.wrap(-text.length / 2, text.length / 2, place - front)

    const states = text.opinionPlaces.map(({ middle, halfWidth }, index) => {
      const opinion = opinions[index]
      const distance = Math.max(0, Math.abs(getTurnFromFront(middle)) - halfWidth)
      const delay = (index / (opinions.length - 1)) * STAGGER
      return {
        arrived: getSmoothProgress({ value: formed * (1 + STAGGER), from: delay, to: delay + 1 }),
        light: 1 - Math.min(1, distance / LIGHT_REACH),
        offset: opinion ? getOpinionOffset({ opinion, index, frame }) : { x: 0, y: 0 },
        homeOpacity: (1 - (hiddenAmounts[index] ?? 0)) * (isWide ? WIDE_OPACITY : 1),
      }
    })

    canvas.clear()
    // The band opens ahead of the letters, so they land on a dark surface.
    canvas.drawBand({ radius, tilt, letterHeight: LETTER_SIZE * ringScale, opened: 1 - (1 - formed) ** 2 })

    for (const { letter, opinionIndex, place, lineOffset, homeX, homeY, fontSize } of text.letters) {
      const state = states[opinionIndex]
      if (!state) continue
      const { arrived, light, offset, homeOpacity } = state
      const look = getLetterLook({
        arrived,
        light,
        home: { x: homeX + offset.x, y: homeY + offset.y, scale: fontSize / LETTER_SIZE, opacity: homeOpacity },
        ring: {
          turn: getTurnFromFront(place),
          radius,
          tilt,
          scale: ringScale,
          lineShift: lineOffset * LETTER_SIZE * ringScale,
        },
      })
      // The letters stay white while they still fly over the light parts of the cube.
      canvas.drawLetter({ ...look, letter, lit: light * formed ** 2 })
    }
  }

  return { measure, draw }
}
