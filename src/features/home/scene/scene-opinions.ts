import { gsap } from 'gsap'

import { HIDDEN_FADE, MAX_OPACITY } from './config-scene'
import type { SceneFrame } from './scene-frame'

interface OpinionWord {
  element: HTMLElement
  centerX: number
  width: number
  isLit: boolean
}

/** Every center is measured from the center of the cube. */
export interface Opinion {
  element: HTMLElement
  words: OpinionWord[]
  centerX: number
  centerY: number
  width: number
  /** From -1, far, to 1, near. Set in opinions.module.css. */
  depth: number
}

export function findOpinions(list: HTMLElement): Opinion[] {
  return Array.from(list.children as HTMLCollectionOf<HTMLElement>, (element) => ({
    element,
    words: Array.from(element.querySelectorAll<HTMLElement>('[data-word]'), (word) => ({
      element: word,
      centerX: 0,
      width: 0,
      isLit: false,
    })),
    centerX: 0,
    centerY: 0,
    width: 0,
    depth: 0,
  }))
}

interface MeasureOpinionsOptions {
  list: HTMLElement
  opinions: Opinion[]
}

/** Reads only offset values, because they ignore the transforms of a running animation. */
export function measureOpinions({ list, opinions }: MeasureOpinionsOptions): void {
  for (const opinion of opinions) {
    const { element, words } = opinion
    const width = element.offsetWidth
    const centerX = element.offsetLeft + width / 2 - list.offsetWidth / 2

    opinion.width = width
    opinion.centerX = centerX
    opinion.centerY = element.offsetTop + element.offsetHeight / 2 - list.offsetHeight / 2
    opinion.depth = Number(getComputedStyle(element).getPropertyValue('--depth'))

    for (const word of words) {
      const { offsetLeft, offsetWidth } = word.element
      word.width = offsetWidth
      word.centerX = element.offsetLeft + offsetLeft + offsetWidth / 2 - list.offsetWidth / 2
    }
  }
}

/** The width of the cube in Figma, divided by its height. */
const CUBE_RATIO = 274 / 290
/** The part of that width that covers a text, without the round corners. */
const COVERED_WIDTH = 0.8
const MAX_SCALE = 0.75

interface HiddenPlaceOptions {
  opinion: Pick<Opinion, 'width' | 'centerX' | 'centerY'>
  cubeHeight: number
  isWide: boolean
}

interface HiddenPlace {
  x: number
  y: number
  scale: number
}

/** Where an opinion waits before it comes out. On a large screen the cube covers it completely. */
export function getHiddenPlace({ opinion, cubeHeight, isWide }: HiddenPlaceOptions): HiddenPlace {
  const { width, centerX, centerY } = opinion
  const y = -centerY * 0.5
  if (!isWide) return { x: -centerX * 0.3, y, scale: MAX_SCALE }

  const scale = Math.min(MAX_SCALE, (cubeHeight * CUBE_RATIO * COVERED_WIDTH) / width)
  // It shrinks towards the edge next to the cube, see transform-origin in opinions.module.css.
  const centerWhenSmall = centerX - (Math.sign(centerX) * width * (1 - scale)) / 2
  return { x: -centerWhenSmall, y, scale }
}

interface OpinionOffsetOptions {
  opinion: Opinion
  index: number
  frame: SceneFrame
}

/** In pixels. At rest the opinions breathe one after the other like a wave, and follow the mouse a little. */
export function getOpinionOffset({ opinion, index, frame }: OpinionOffsetOptions) {
  const { motion, time } = frame
  const parallax = 1 + opinion.depth * 0.8
  return {
    x: motion.mouseX * -16 * parallax,
    y: motion.mouseY * -12 * parallax + Math.sin(time * 0.8 - 0.6 - index * 0.9) * (3 + opinion.depth),
  }
}

/** In pixels, a bit more than half of --size-light. */
const LIGHT_REACH = 120

interface LightPositionOptions {
  opinion: Opinion
  /** From 0 to 1 while the cube turns by itself. */
  idleTurn: number
}

/** Measured from the center of the cube. */
function getLightPosition({ opinion, idleTurn }: LightPositionOptions): number {
  return Math.sign(opinion.centerX) * idleTurn * (window.innerWidth / 2 + LIGHT_REACH)
}

interface LightWordsOptions {
  words: OpinionWord[]
  lightPosition?: number
}

export function lightWords({ words, lightPosition = Infinity }: LightWordsOptions): void {
  for (const word of words) {
    const distance = lightPosition - word.centerX
    const isLit = Math.abs(distance) < LIGHT_REACH + word.width / 2

    if (isLit) word.element.style.setProperty('--light', `${distance + word.width / 2}px`)
    else if (word.isLit) word.element.style.removeProperty('--light')
    word.isLit = isLit
  }
}

interface DrawOpinionOptions {
  opinion: Opinion
  index: number
  frame: SceneFrame
}

export function drawOpinion({ opinion, index, frame }: DrawOpinionOptions): void {
  const { element, words } = opinion
  const { motion, isWide, cubeHeight, hiddenAmounts, formed } = frame

  if (formed > 0) {
    // Only invisible, so a screen reader still finds the opinions while the ring shows their letters.
    gsap.set(element, { opacity: 0 })
    return
  }

  const hidden = hiddenAmounts[index] ?? 0
  const hiddenPlace = getHiddenPlace({ opinion, cubeHeight, isWide })
  const offset = getOpinionOffset({ opinion, index, frame })

  lightWords({ words, lightPosition: getLightPosition({ opinion, idleTurn: motion.idle }) })
  gsap.set(element, {
    x: offset.x + hiddenPlace.x * hidden,
    y: offset.y + hiddenPlace.y * hidden,
    scale: 1 - hidden * (1 - hiddenPlace.scale),
    opacity: Math.min(MAX_OPACITY, (1 - hidden) * (isWide ? HIDDEN_FADE : 1)),
    zIndex: isWide && hidden > 0 ? 0 : 2,
  })
}
