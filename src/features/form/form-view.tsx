'use client'

import type { FC } from 'react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { AppHeader } from '@/components/app-header'
import { Cube } from '@/components/cube'
import type { CubePlayer } from '@/components/cube'
import { PageTransition } from '@/components/page-transition'
import { hidden } from '@/components/visually-hidden'
import type { Answers } from '@/features/answers'
import { answersSchema, useAnswers, useStartOver } from '@/features/answers'

import { AnswerStep } from './answer-step'
import styles from './form.module.css'
import { pulse, shake } from './gestures'

type Step = keyof Answers

const ADDRESS: Record<Step, string> = { firstName: '/form', email: '/form?step=email' }
const SCHEMA = answersSchema.shape
const QUESTIONS = {
  firstName: {
    prompt: 'Let’s start with the basics. Type in your first name.',
    label: 'First name',
    autoComplete: 'given-name',
    enterKeyHint: 'next',
  },
  email: {
    prompt: 'How should we contact you? Type in your email address.',
    label: 'Email address',
    type: 'email',
    autoComplete: 'email',
    enterKeyHint: 'send',
  },
} as const

interface FormProps {
  isEmailAddress?: boolean
}

const Form: FC<FormProps> = ({ isEmailAddress = false }) => {
  const router = useRouter()
  const startOver = useStartOver()
  const { answers, saveAnswers } = useAnswers()

  const [cube, setCube] = useState<CubePlayer | null>(null)
  const cubeRef = useRef<HTMLDivElement>(null)
  const wholeTurnsRef = useRef(0)
  const [drafts, setDrafts] = useState(answers)
  const [isSending, setIsSending] = useState(false)

  const hasFirstName = SCHEMA.firstName.safeParse(drafts.firstName).success
  const step: Step = isEmailAddress && hasFirstName ? 'email' : 'firstName'

  useEffect(() => {
    if (isEmailAddress && !hasFirstName) router.replace(ADDRESS.firstName)
  }, [isEmailAddress, hasFirstName, router])

  const [shownStep, setShownStep] = useState(step)
  if (step !== shownStep) {
    setShownStep(step)
    setIsSending(false)
  }

  // Also turns when the browser's own back button changes the step.
  const turnedStepRef = useRef(step)
  useEffect(() => {
    if (step === turnedStepRef.current) return
    turnedStepRef.current = step
    wholeTurnsRef.current += step === 'email' ? 1 : -1
    void cube?.turnTo({ turns: wholeTurnsRef.current, duration: 0.8 })
  }, [step, cube])

  const answerFirstName = (firstName: string) => {
    saveAnswers({ firstName })
    router.push(ADDRESS.email, { transitionTypes: ['forward'] })
  }

  const answerEmail = async (email: string) => {
    saveAnswers({ firstName: drafts.firstName.trim(), email })
    setIsSending(true)
    wholeTurnsRef.current += 2
    // Leaving this step starts a newer turn, so this one never resolves and never opens the result.
    await cube?.turnTo({ turns: wholeTurnsRef.current, duration: 1.2 })
    router.push('/result', { transitionTypes: ['forward'] })
  }

  const listen = (value: string) => {
    const before = drafts[step]
    const becameValid = !SCHEMA[step].safeParse(before).success && SCHEMA[step].safeParse(value).success
    setDrafts({ ...drafts, [step]: value })

    // A newer turn would cut off the one that opens the result.
    if (isSending) return

    if (cubeRef.current) pulse(cubeRef.current)
    if (becameValid) {
      wholeTurnsRef.current += 1
      cube?.follow(wholeTurnsRef.current)
    } else {
      cube?.nudge(value.length < before.length ? -1 : 1)
    }
  }

  const sayMistake = (message: string) => {
    if (cubeRef.current) shake(cubeRef.current)
    cube?.speak({ text: message, startedAt: performance.now() })
  }

  const cancelAndStartOver = () => {
    wholeTurnsRef.current -= 1
    void cube?.turnTo({ turns: wholeTurnsRef.current, duration: 0.8 })
    startOver()
  }

  const goBack = () => {
    router.push(step === 'email' ? ADDRESS.firstName : '/walkthrough', { transitionTypes: ['back'] })
  }

  return (
    <PageTransition>
      <div className={styles.screen}>
        <AppHeader onBack={goBack} onRestart={cancelAndStartOver} />

        <main className={styles.main}>
          <div className={styles.cube} ref={cubeRef} data-awake={SCHEMA[step].safeParse(drafts[step]).success}>
            <Cube look="solid" onReady={setCube} />
          </div>

          <PageTransition key={step}>
            <AnswerStep
              {...QUESTIONS[step]}
              name={step}
              initialValue={drafts[step]}
              schema={SCHEMA[step]}
              onChange={listen}
              onAnswer={step === 'email' ? answerEmail : answerFirstName}
              onMistake={sayMistake}
              isSending={isSending}
            />
          </PageTransition>

          <p className={hidden.visuallyHidden} role="status">
            {isSending && 'Sending your answers.'}
          </p>
        </main>
      </div>
    </PageTransition>
  )
}

const FormAtAddress: FC = () => <Form isEmailAddress={useSearchParams().get('step') === 'email'} />

/** The address is unknown at build time, but a fresh visit has no answers yet, so it always starts at the first step. */
export const FormView: FC = () => (
  <Suspense fallback={<Form />}>
    <FormAtAddress />
  </Suspense>
)
