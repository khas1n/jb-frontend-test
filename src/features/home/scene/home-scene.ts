import { gsap } from 'gsap'

import type { CubePlayer } from '@/components/cube'
import { damp } from '@/lib/damp'

import { IDLE_TURN, INTRO_DURATION, LIQUID, SCROLL_LAG, SWELL, WARM_UP } from './config-scene'
import { createOpinionRing } from './opinion-ring'
import type { SceneFrame, SceneMotion } from './scene-frame'
import { INTRO_GATHERED, readFrame } from './scene-frame'
import type { Opinion } from './scene-opinions'
import { drawOpinion, findOpinions, lightWords, measureOpinions } from './scene-opinions'

interface DrawCubeOptions {
  cubeElement: HTMLElement
  opinions: Opinion[]
  frame: SceneFrame
}

function drawCube({ cubeElement, opinions, frame }: DrawCubeOptions): void {
  const { motion, time, cubeHeight, spoken, burst, voice } = frame
  const leans = opinions.map(({ centerX }, index) => Math.sign(centerX) * (spoken[index] ?? 0))
  const lean = leans.reduce((sum, value) => sum + value, 0)
  const swell = voice * SWELL.voice + burst * SWELL.finale
  // Grows upwards, so it never comes closer to the title.
  const swellY = (-swell * cubeHeight) / 2

  gsap.set(cubeElement, {
    x: motion.mouseX * -16 + lean * 10,
    y: motion.mouseY * -12 + Math.sin(time * 0.8) * 3 + swellY,
    rotation: lean * 5,
    scale: 1 + swell,
  })
}

interface HomeSceneParts {
  track: HTMLElement
  cubeElement: HTMLElement
  cube: CubePlayer
  opinionList: HTMLElement
  ringElement: HTMLElement
}

interface HomeScene {
  intro: gsap.core.Tween
  destroy: () => void
}

export function createHomeScene({ track, cubeElement, cube, opinionList, ringElement }: HomeSceneParts): HomeScene {
  const motion: SceneMotion = { intro: 0, idle: 0, scroll: 0, mouseX: 0, mouseY: 0 }
  const opinions = findOpinions(opinionList)
  const ring = createOpinionRing({ ring: ringElement, list: opinionList, opinions })
  const wideScreen = window.matchMedia('(min-width: 64em)')

  let cubeHeight = 0
  let liquid = LIQUID.rest
  let lastScroll = 0
  let framesDrawn = 0
  let hasRing = false

  const measure = () => {
    measureOpinions({ list: opinionList, opinions })
    ring.measure()
    cubeHeight = opinionList.offsetHeight
    // Very large text gets a normal page without the long scroll, and there the opinions stay a list.
    hasRing = track.offsetHeight > window.innerHeight * 2
  }
  measure()
  void document.fonts.ready.then(measure)
  opinionList.dataset.speaking = ''

  const intro = gsap.to(motion, { intro: 1, duration: INTRO_DURATION, ease: 'none', paused: true })
  intro.progress(INTRO_GATHERED)
  const idleTurns = gsap.to(motion, {
    idle: 1,
    duration: IDLE_TURN.duration,
    delay: INTRO_DURATION + IDLE_TURN.delay,
    repeat: -1,
    repeatDelay: IDLE_TURN.pause,
    ease: 'none',
  })
  const scroll = gsap.to(motion, {
    scroll: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: wideScreen.matches ? SCROLL_LAG.wide : SCROLL_LAG.phone,
    },
  })

  const updateLiquid = ({ seconds, burst }: SceneFrame) => {
    const scrollSpeed = Math.abs(motion.scroll - lastScroll) / Math.max(seconds, 0.001)
    lastScroll = motion.scroll
    const push = intro.isActive()
      ? Math.sin(motion.intro * Math.PI)
      : Math.max(Math.min(1, scrollSpeed * 1.5), Math.sin(burst * Math.PI))
    liquid = damp({ from: liquid, to: LIQUID.rest + push * LIQUID.extra, speed: 3, seconds })
  }

  /** The cube only turns by itself at the top. After that the scroll turns it. */
  const updateIdleTurns = () => {
    const isBetweenTurns = motion.idle === 0 || motion.idle === 1
    if (motion.scroll < 0.01) idleTurns.resume()
    else if (isBetweenTurns) idleTurns.pause()
  }

  const warmUp = () => {
    opinions.forEach(({ element, words }) => {
      gsap.set(element, { opacity: WARM_UP.opacity, scale: 1.2 })
      lightWords({ words, lightPosition: words[0]?.centerX })
    })
    gsap.set(cubeElement, { rotation: 0.2, scale: 1.002 })
    track.style.setProperty('--handover', String(WARM_UP.opacity))
  }

  const draw = () => {
    const frame = readFrame({ motion, opinionCount: opinions.length, cubeHeight, isWide: wideScreen.matches, hasRing })
    const { listening, handover, turned, voice } = frame

    const speed = (liquid - LIQUID.rest) / LIQUID.extra
    opinions.forEach((opinion, index) => drawOpinion({ opinion, index, frame }))
    ring.draw({ frame, speed })

    updateLiquid(frame)
    updateIdleTurns()
    const introTurns = gsap.parseEase('sine.inOut')(motion.intro)
    // One turn from each opinion to the next, so the cube and the ring move as one.
    const scrollTurns = turned * (opinions.length - 1)
    cube.seek({
      turns: introTurns + motion.idle + scrollTurns,
      material: { liquid },
    })
    drawCube({ cubeElement, opinions, frame })
    cubeElement.style.setProperty('--voice', String(voice))
    track.style.setProperty('--handover', String(handover))
    track.style.setProperty('--listening', String(listening))

    framesDrawn++
    if (framesDrawn <= WARM_UP.frames) warmUp()
    // The graphics card runs a few frames behind.
    if (framesDrawn === WARM_UP.frames * 2) intro.play()
  }

  const moveX = gsap.quickTo(motion, 'mouseX', { duration: 1.4, ease: 'power3.out' })
  const moveY = gsap.quickTo(motion, 'mouseY', { duration: 1.4, ease: 'power3.out' })
  const followMouse = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    moveX(event.clientX / window.innerWidth - 0.5)
    moveY(event.clientY / window.innerHeight - 0.5)
  }

  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(opinionList)
  window.addEventListener('pointermove', followMouse)
  gsap.ticker.add(draw)

  return {
    intro,
    destroy: () => {
      delete opinionList.dataset.speaking
      delete ringElement.dataset.formed
      track.style.removeProperty('--handover')
      track.style.removeProperty('--listening')
      gsap.ticker.remove(draw)
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', followMouse)
      scroll.scrollTrigger?.kill()
      gsap.killTweensOf(motion)
    },
  }
}
