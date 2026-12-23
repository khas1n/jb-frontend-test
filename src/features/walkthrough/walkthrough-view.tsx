'use client'

import type { FC } from 'react'
import { useCallback, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Swiper as SwiperInstance } from 'swiper'
import { Keyboard } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'

import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/button'
import { Cube } from '@/components/cube'
import type { CubePlayer, Speech } from '@/components/cube'
import { PageTransition } from '@/components/page-transition'
import { RevealText } from '@/components/reveal-text'
import { hidden } from '@/components/visually-hidden'
import { useStartOver } from '@/features/answers'

import { SLIDES } from './slides'

import 'swiper/css'

import styles from './walkthrough.module.css'

const LAST_INDEX = SLIDES.length - 1

const takeFocus = (element: HTMLElement | null) => element?.focus()

export const WalkthroughView: FC = () => {
  const router = useRouter()
  const startOver = useStartOver()

  // Not state: an update waits for the page transition, and the first press would be lost.
  const swiperRef = useRef<SwiperInstance | null>(null)
  const cubeRef = useRef<CubePlayer | null>(null)
  const speechRef = useRef<Speech>({ text: '', startedAt: 0 })
  const [index, setIndex] = useState(0)
  const [hasMoved, setHasMoved] = useState(false)

  // The last slide replaces the button with a link, which then has to take over the focus.
  const actionRef = useRef<HTMLDivElement>(null)
  const [hadFocus, setHadFocus] = useState(false)
  const focusRef = hadFocus ? takeFocus : undefined

  const isLast = index === LAST_INDEX

  const turnOncePerSlide = ({ progress }: SwiperInstance) => cubeRef.current?.follow(progress * LAST_INDEX)

  const speak = (speech: Speech) => {
    speechRef.current = speech
    cubeRef.current?.speak(speech)
  }

  const joinSpeech = useCallback((cube: CubePlayer) => {
    cubeRef.current = cube
    cube.speak(speechRef.current)
  }, [])

  const goBack = () => {
    if (index > 0) swiperRef.current?.slidePrev()
    else router.push('/', { transitionTypes: ['back'] })
  }

  return (
    <>
      {/* Outside the transition, or it would cover the travelling cube. */}
      <div className={styles.middleGlow} data-visible={index === 0} />
      <PageTransition>
        <div className={styles.screen}>
          <AppHeader onBack={goBack} onRestart={startOver} />

          <main className={styles.main}>
            <h1 className={hidden.visuallyHidden}>How it works</h1>

            <div className={styles.scene}>
              <div className={styles.cube}>
                <Cube onReady={joinSpeech} />
              </div>
              <Swiper
                className={styles.swiper}
                modules={[Keyboard]}
                keyboard={{ enabled: true, pageUpDown: false }}
                speed={600}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper
                }}
                onProgress={turnOncePerSlide}
                onSlideChange={({ activeIndex }) => {
                  setIndex(activeIndex)
                  setHasMoved(true)
                  setHadFocus(Boolean(actionRef.current?.contains(document.activeElement)))
                }}>
                {SLIDES.map((text, slideIndex) => (
                  <SwiperSlide key={text}>
                    <p
                      className={styles.story}
                      inert={slideIndex !== index}
                      onAnimationStart={({ timeStamp }) => speak({ text, startedAt: timeStamp })}>
                      <RevealText isActive={slideIndex === index}>{text}</RevealText>
                    </p>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            <div className={styles.dots} aria-hidden="true">
              {SLIDES.map((text, slideIndex) => (
                <span key={text} data-active={slideIndex === index} />
              ))}
            </div>

            <p className={hidden.visuallyHidden} role="status">
              {hasMoved && `Step ${index + 1} of ${SLIDES.length}. ${SLIDES[index]}`}
            </p>

            <div className={styles.action} ref={actionRef}>
              {isLast ? (
                <Button variant="light" ref={focusRef} render={<Link href="/form" transitionTypes={['forward']} />}>
                  Get started
                </Button>
              ) : (
                <Button variant="outline" ref={focusRef} onClick={() => swiperRef.current?.slideNext()}>
                  Continue
                </Button>
              )}
            </div>
          </main>
        </div>
      </PageTransition>
    </>
  )
}
