interface PlayOptions {
  element: HTMLElement
  keyframes: PropertyIndexedKeyframes
  duration: number
}

function play({ element, keyframes, duration }: PlayOptions) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  element.animate(keyframes, { duration, easing: 'ease-out' })
}

const SHAKE = { transform: [0, -5, 4, -2, 0].map((x) => `translateX(${x}px)`) }
const PULSE = { transform: ['none', 'scale(1.14)', 'none'] }

export const shake = (element: HTMLElement) => play({ element, keyframes: SHAKE, duration: 320 })
export const pulse = (element: HTMLElement) => play({ element, keyframes: PULSE, duration: 240 })
