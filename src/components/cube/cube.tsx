'use client'

import type { FC } from 'react'
import { useEffect, useRef, useState, ViewTransition } from 'react'
import Image from 'next/image'

import type { CubeLook, CubePlayer } from './cube-player'
import { artboardStyle, createCubePlayer } from './cube-player'
import restImage from './cube-rest.webp'
import solidImage from './cube-solid.svg'
import styles from './cube.module.css'

export interface CubeProps {
  look?: CubeLook
  /** Never called with reduced motion, because then the cube stays a still image. */
  onReady: (player: CubePlayer) => void
}

/** A still image until Lottie has loaded. One transition name on every page lets the cube travel between them. */
export const Cube: FC<CubeProps> = ({ look = 'textured', onReady }) => {
  const artboardRef = useRef<HTMLDivElement>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const artboard = artboardRef.current
    if (!artboard || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const controller = new AbortController()
    let player: CubePlayer | undefined

    createCubePlayer({ container: artboard, look, signal: controller.signal })
      .then((created) => {
        player = created
        setIsReady(true)
        onReady(created)
      })
      .catch(() => {
        // The still image stays when Lottie is cancelled or fails to load.
      })

    return () => {
      controller.abort()
      player?.destroy()
    }
  }, [look, onReady])

  return (
    <ViewTransition name="cube" share="cube" default="none">
      <div className={styles.cube} data-ready={isReady} aria-hidden="true">
        <Image className={styles.rest} src={look === 'textured' ? restImage : solidImage} alt="" preload unoptimized />
        <div className={styles.artboard} ref={artboardRef} style={artboardStyle} />
      </div>
    </ViewTransition>
  )
}
