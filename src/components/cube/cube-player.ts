import { gsap } from 'gsap'

import { damp } from '@/lib/damp'

import textureImage from './cube-texture.webp'
import { evenTurns } from './even-turns'
import type { MaterialLook } from './liquid-material'
import { ARTBOARD, createLiquidMaterial, CUBE } from './liquid-material'
import { findBeats, getSway, SECONDS_PER_CHARACTER } from './speech'

/** Stretches the artboard so the resting Lottie cube covers its parent exactly. */
export const artboardStyle = {
  left: `${(-CUBE.x / CUBE.width) * 100}%`,
  top: `${(-CUBE.y / CUBE.height) * 100}%`,
  width: `${(ARTBOARD / CUBE.width) * 100}%`,
  height: `${(ARTBOARD / CUBE.height) * 100}%`,
}

const IDLE: MaterialLook = { liquid: 0.4 }
const FLOW_FADE_IN_DURATION = 1.2
const MAX_FRAMES_PER_SECOND = 70
/** Sending the outline to the graphics card is the slowest part of a frame, and more pixels are hard to see. */
const MAX_PIXEL_RATIO = 2

const SPRING = { stiffness: 55, damping: 11.5 }
const NUDGE = { turnsPerSecond: 2.4, maxTurnsPerSecond: 4.5 }
const SPEECH = { turn: 0.09, growth: 0.035 }

export type CubeLook = 'textured' | 'solid'

export interface SeekOptions {
  turns: number
  material?: MaterialLook
}

export interface TurnOptions {
  turns: number
  duration: number
}

export interface Speech {
  text: string
  /** On the clock of performance.now(). */
  startedAt: number
}

export interface CubePlayer {
  seek: (options: SeekOptions) => void
  /** Resolves at the end of the turn, but never when a newer turn takes over. */
  turnTo: (options: TurnOptions) => Promise<void>
  /** Springs to a number of turns, and keeps its speed when that number changes. */
  follow: (turns: number) => void
  nudge: (direction: 1 | -1) => void
  speak: (speech: Speech) => void
  destroy: () => void
}

export interface CubePlayerOptions {
  container: HTMLElement
  look: CubeLook
  signal: AbortSignal
}

/** Lottie draws the outline and WebGL fills it. The solid look, and a browser without WebGL, get a 2D fill. */
export async function createCubePlayer({ container, look, signal }: CubePlayerOptions): Promise<CubePlayer> {
  const texture = new Image()
  if (look === 'textured') texture.src = textureImage.src

  // lottie-web breaks on the server, so it cannot be a normal import.
  const [{ default: lottie }, { default: animationData }] = await Promise.all([
    import('lottie-web/build/player/lottie_light_canvas'),
    import('./cube-spin.json'),
    look === 'textured' && texture.decode(),
  ])

  signal.throwIfAborted()

  const animation = lottie.loadAnimation({
    container,
    renderer: 'canvas',
    loop: false,
    autoplay: false,
    animationData,
    rendererSettings: { preserveAspectRatio: 'none', dpr: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO) },
  })

  const material = look === 'textured' ? createLiquidMaterial(texture) : undefined
  if (material) {
    material.canvas.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%;'
    container.append(material.canvas)
  }

  const fill = (canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d')
    if (!context) return

    context.save()
    context.setTransform(canvas.width / ARTBOARD, 0, 0, canvas.height / ARTBOARD, 0, 0)
    const onlyInsideOutline = 'source-in'
    context.globalCompositeOperation = onlyInsideOutline
    if (look === 'textured') {
      context.drawImage(texture, CUBE.x, CUBE.y, CUBE.width, CUBE.height)
    } else {
      context.fillStyle = getComputedStyle(container).color
      context.fillRect(0, 0, ARTBOARD, ARTBOARD)
    }
    context.restore()
  }

  const position = { turns: 0, flow: 0 }
  let materialLook = IDLE
  let isNewOutline = true

  const paint = () => {
    const outline = container.querySelector('canvas')
    if (!outline) return

    const isDrawn =
      material?.draw({
        ...materialLook,
        outline,
        isNewOutline,
        liquid: materialLook.liquid * position.flow,
        seconds: gsap.ticker.time,
      }) ?? false
    isNewOutline = false
    if (material) material.canvas.hidden = !isDrawn
    outline.style.visibility = isDrawn ? 'hidden' : ''
    if (!isDrawn) fill(outline)
  }

  const seek = ({ turns, material: nextLook = IDLE }: SeekOptions) => {
    materialLook = nextLook
    const frame = gsap.utils.wrap(0, 1, turns) * (animation.totalFrames - 1)
    isNewOutline ||= frame !== animation.currentFrame
    animation.goToAndStop(frame, true)
    if (!material) paint()
  }
  seek({ turns: 0 })
  paint()

  let springTarget: number | undefined
  let turnsPerSecond = 0
  let lean = 0
  let sway = 0
  let speech = { beats: [] as number[], startedAt: 0 }

  const moveSpring = (seconds: number) => {
    if (springTarget === undefined) return
    const pull = (springTarget - position.turns) * SPRING.stiffness
    turnsPerSecond += (pull - turnsPerSecond * SPRING.damping) * seconds
    position.turns += turnsPerSecond * seconds
    if (Math.abs(springTarget - position.turns) < 0.0005 && Math.abs(turnsPerSecond) < 0.005) {
      position.turns = springTarget
      springTarget = undefined
      turnsPerSecond = 0
    }
  }

  const moveLean = (seconds: number) => {
    const target = gsap.utils.clamp(-1, 1, turnsPerSecond / 3)
    lean = damp({ from: lean, to: target, speed: 9, seconds })
    if (springTarget === undefined && Math.abs(lean) < 0.001) lean = 0
  }

  const moveSway = (seconds: number) => {
    const character = (performance.now() - speech.startedAt) / 1000 / SECONDS_PER_CHARACTER
    sway = damp({ from: sway, to: getSway({ beats: speech.beats, character }), speed: 10, seconds })
    if (Math.abs(sway) < 0.001) sway = 0
  }

  let lastFrame = 0
  const update = (time: number) => {
    if (time - lastFrame < 1 / MAX_FRAMES_PER_SECOND) return
    const seconds = Math.min(time - lastFrame, 1 / 30)
    lastFrame = time

    const wasMoving = springTarget !== undefined || lean !== 0 || sway !== 0
    moveSpring(seconds)
    moveLean(seconds)
    moveSway(seconds)

    if (wasMoving || sway !== 0) {
      seek({
        turns: evenTurns(position.turns + sway * SPEECH.turn),
        material: { liquid: IDLE.liquid + Math.min(0.6, Math.abs(turnsPerSecond) * 0.25) },
      })
      gsap.set(container, {
        x: lean * -14,
        rotation: lean * -4,
        scale: 1 + sway ** 2 * SPEECH.growth - Math.abs(lean) * 0.05,
      })
    }

    if (material) paint()
  }
  if (material) gsap.to(position, { flow: 1, duration: FLOW_FADE_IN_DURATION, ease: 'sine.inOut' })
  gsap.ticker.add(update)

  const resizeObserver = new ResizeObserver(() => {
    animation.resize()
    isNewOutline = true
    paint()
  })
  resizeObserver.observe(container)

  let turning: gsap.core.Tween | undefined

  return {
    seek,
    turnTo: async ({ turns, duration }) => {
      turning?.kill()
      springTarget = undefined
      turnsPerSecond = 0
      const tween: gsap.core.Tween = gsap.to(position, {
        turns,
        duration,
        ease: 'power2.inOut',
        onUpdate: () => {
          const mostLiquidHalfway = IDLE.liquid + Math.sin(tween.progress() * Math.PI) * 0.6
          seek({
            turns: evenTurns(position.turns),
            material: { liquid: gsap.utils.interpolate(materialLook.liquid, mostLiquidHalfway, 0.15) },
          })
        },
      })
      turning = tween
      await tween
    },
    follow: (turns) => {
      turning?.kill()
      springTarget = turns
    },
    nudge: (direction) => {
      if (turning?.isActive()) return
      springTarget ??= Math.round(position.turns)
      const pushed = turnsPerSecond + direction * NUDGE.turnsPerSecond
      turnsPerSecond = gsap.utils.clamp(-NUDGE.maxTurnsPerSecond, NUDGE.maxTurnsPerSecond, pushed)
    },
    speak: ({ text, startedAt }) => {
      speech = { beats: findBeats(text), startedAt }
    },
    destroy: () => {
      gsap.ticker.remove(update)
      gsap.killTweensOf(position)
      resizeObserver.disconnect()
      animation.destroy()
      material?.destroy()
    },
  }
}
