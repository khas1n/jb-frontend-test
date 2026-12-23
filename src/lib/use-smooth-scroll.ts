import type { RefObject } from 'react'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import 'lenis/dist/lenis.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Stays null with reduced motion. */
export function useSmoothScroll(): RefObject<Lenis | null> {
  const lenisRef = useRef<Lenis | null>(null)

  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis()
      lenisRef.current = lenis

      const tick = (seconds: number) => lenis.raf(seconds * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      return () => {
        gsap.ticker.remove(tick)
        gsap.ticker.lagSmoothing(500, 33)
        lenis.destroy()
        lenisRef.current = null
      }
    })
  })

  return lenisRef
}
