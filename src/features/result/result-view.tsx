'use client'

import type { FC } from 'react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/button'
import { Cube } from '@/components/cube'
import type { CubePlayer } from '@/components/cube'
import { PageTransition } from '@/components/page-transition'
import { RevealText } from '@/components/reveal-text'
import { useAnswers, useStartOver } from '@/features/answers'

import styles from './result.module.css'

const celebrate = (cube: CubePlayer) => void cube.turnTo({ turns: 1, duration: 1.6 })

export const ResultView: FC = () => {
  const router = useRouter()
  const startOver = useStartOver()
  const { answers, clearAnswers } = useAnswers()

  // A copy, so clearing the answers on the way out does not change this page.
  const [{ firstName, email }] = useState(answers)
  const isComplete = Boolean(firstName && email)

  useEffect(() => {
    if (!isComplete) router.replace('/form')
  }, [isComplete, router])

  if (!isComplete) return null

  return (
    <PageTransition>
      <div className={styles.screen}>
        <AppHeader
          onBack={() => router.push('/form?step=email', { transitionTypes: ['back'] })}
          onRestart={startOver}
        />

        <main className={styles.main}>
          <div className={styles.cube}>
            <Cube look="solid" onReady={celebrate} />
          </div>

          <h1 className={styles.message}>
            <RevealText>{`Thanks, ${firstName}! Now, it’s time to get a reality\u00A0check.`}</RevealText>
          </h1>
          <p className={styles.message}>This will take 2-3 minutes.</p>
          <p className={styles.contact}>We’ll contact you at {email}</p>

          <div className={styles.action}>
            <Button variant="light" render={<Link href="/" transitionTypes={['forward']} onNavigate={clearAnswers} />}>
              Continue
            </Button>
          </div>
        </main>
      </div>
    </PageTransition>
  )
}
