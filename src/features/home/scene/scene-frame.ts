import { gsap } from 'gsap'

/** The whole story of the scroll, from 0 at the top to 1 at the bottom. */
const STORY = {
  titleDims: { from: 0, to: 0.06 },
  ringForms: { from: 0, to: 0.12 },
  ringTurns: { from: 0.12, to: 1 },
  titleReturns: { from: 0.74, to: 0.8 },
  cubeShines: { from: 0.77, to: 0.91 },
  buttonShines: { from: 0.87, to: 1 },
}

export const INTRO_GATHERED = 0.2
const INTRO_STAGGER = 0.35
const INTRO_REVEAL = 0.45

interface ProgressOptions {
  value: number
  from: number
  to: number
}

const getProgress = ({ value, from, to }: ProgressOptions) => gsap.utils.clamp(0, 1, (value - from) / (to - from))

/** Starts and ends gently. */
export const getSmoothProgress = (options: ProgressOptions) => {
  const progress = getProgress(options)
  return progress * progress * (3 - 2 * progress)
}

/** Every value goes from 0 to 1. */
interface Story {
  /** How far the opinions have formed the ring. */
  formed: number
  /** How far the ring has turned from the first opinion to the last. */
  turned: number
  /** How far the title steps back for the opinions. */
  listening: number
  /** How far the light of the finale has come out of the cube. */
  burst: number
  /** How far that light has reached the button. */
  handover: number
}

export function getStory(scroll: number): Story {
  const titleDims = getSmoothProgress({ value: scroll, ...STORY.titleDims })
  const titleReturns = getSmoothProgress({ value: scroll, ...STORY.titleReturns })
  return {
    formed: getProgress({ value: scroll, ...STORY.ringForms }),
    turned: getProgress({ value: scroll, ...STORY.ringTurns }),
    listening: titleDims * (1 - titleReturns),
    burst: getSmoothProgress({ value: scroll, ...STORY.cubeShines }),
    handover: getSmoothProgress({ value: scroll, ...STORY.buttonShines }),
  }
}

interface HiddenAmountOptions {
  introProgress: number
  /** From 0 for the first opinion to 1 for the last. */
  order: number
}

/** From 0, in its place, to 1, behind the cube. All opinions go in together and come out one by one. */
export function getHiddenAmount({ introProgress, order }: HiddenAmountOptions): number {
  const revealStart = INTRO_GATHERED + order * INTRO_STAGGER
  const gathered = getSmoothProgress({ value: introProgress, from: 0, to: INTRO_GATHERED })
  const revealed = getSmoothProgress({ value: introProgress, from: revealStart, to: revealStart + INTRO_REVEAL })
  return gathered * (1 - revealed)
}

/** The values that GSAP animates. Everything on the screen follows from them. */
export interface SceneMotion {
  intro: number
  idle: number
  scroll: number
  mouseX: number
  mouseY: number
}

export interface SceneFrame extends Story {
  motion: SceneMotion
  time: number
  seconds: number
  isWide: boolean
  /** The height of the cube without any growth. */
  cubeHeight: number
  /** For each opinion, from 0, in its place, to 1, behind the cube. */
  hiddenAmounts: number[]
  /** For each opinion, how far it is on its way into or out of the cube, from 0 to 1. */
  spoken: number[]
  /** How strongly the cube speaks, from 0 to 1. */
  voice: number
}

interface ReadFrameOptions {
  motion: SceneMotion
  opinionCount: number
  cubeHeight: number
  isWide: boolean
  hasRing: boolean
}

export function readFrame({ motion, opinionCount, cubeHeight, isWide, hasRing }: ReadFrameOptions): SceneFrame {
  const story = getStory(motion.scroll)
  // Without the long scroll the opinions stay a list, and the title stays in full light.
  const { formed, listening } = hasRing ? story : { formed: 0, listening: 0 }

  const hiddenAmounts = Array.from({ length: opinionCount }, (_, index) =>
    getHiddenAmount({ introProgress: motion.intro, order: index / (opinionCount - 1) }),
  )
  const spoken = hiddenAmounts.map((hidden) => Math.sin(hidden * Math.PI))
  const idleVoice = Math.sin(Math.min(1, motion.idle * 2) * Math.PI) ** 2

  return {
    ...story,
    formed,
    listening,
    motion,
    time: gsap.ticker.time,
    seconds: Math.min(gsap.ticker.deltaRatio(1), 0.1),
    isWide,
    cubeHeight,
    hiddenAmounts,
    spoken,
    voice: Math.max(idleVoice, formed, story.burst, ...spoken),
  }
}
