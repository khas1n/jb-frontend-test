'use client'

import type { FC, ReactNode } from 'react'
import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'

import { AppHeader } from '@/components/app-header'
import { Cube } from '@/components/cube'
import type { CubePlayer } from '@/components/cube'
import { useSmoothScroll } from '@/lib/use-smooth-scroll'

import styles from './home.module.css'
import { Opinions } from './opinions/opinions'
import { createHomeScene } from './scene/home-scene'

export interface HomeStageProps {
  children: ReactNode
}

export const HomeStage: FC<HomeStageProps> = ({ children }) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const visualRef = useRef<HTMLDivElement>(null)
  const cubeRef = useRef<HTMLDivElement>(null)
  const opinionsRef = useRef<HTMLUListElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<gsap.core.Tween | null>(null)
  const [cube, setCube] = useState<CubePlayer | null>(null)
  const lenisRef = useSmoothScroll()

  useGSAP(
    () => {
      const track = trackRef.current
      const cubeElement = cubeRef.current
      const opinions = opinionsRef.current
      const ring = ringRef.current
      if (!cube || !track || !cubeElement || !opinions || !ring) return

      const scene = createHomeScene({ track, cubeElement, cube, opinionList: opinions, ringElement: ring })
      introRef.current = scene.intro
      return scene.destroy
    },
    { dependencies: [cube] },
  )

  const replay = () => {
    const lenis = lenisRef.current
    const intro = introRef.current

    if (intro?.isActive()) return

    if (lenis && intro) {
      lenis.scrollTo(0, { onComplete: () => intro.restart() })
    } else {
      // Without the scene, a fade still shows that the press worked.
      gsap.fromTo(visualRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 })
    }
  }

  return (
    <div className={styles.track} ref={trackRef}>
      <div className={styles.stage}>
        <AppHeader onRestart={replay} restartLabel="Replay animation" />
        <main className={styles.main}>
          <div className={styles.visual} ref={visualRef}>
            <div className={styles.cube} ref={cubeRef}>
              <Cube onReady={setCube} />
            </div>
            <Opinions ref={opinionsRef} ringRef={ringRef} />
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
