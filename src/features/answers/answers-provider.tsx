'use client'

import type { FC, ReactNode } from 'react'
import { createContext, useContext, useState } from 'react'

import type { Answers } from './answers-schema'

interface AnswersContextValue {
  answers: Answers
  saveAnswers: (newAnswers: Partial<Answers>) => void
  clearAnswers: () => void
}

const EMPTY_ANSWERS: Answers = { firstName: '', email: '' }

const AnswersContext = createContext<AnswersContextValue | null>(null)

/** In memory only, so a refresh empties it (ADR 0003). */
export const AnswersProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [answers, setAnswers] = useState(EMPTY_ANSWERS)

  const saveAnswers = (newAnswers: Partial<Answers>) => setAnswers((current) => ({ ...current, ...newAnswers }))
  const clearAnswers = () => setAnswers(EMPTY_ANSWERS)

  return <AnswersContext value={{ answers, saveAnswers, clearAnswers }}>{children}</AnswersContext>
}

export function useAnswers(): AnswersContextValue {
  const context = useContext(AnswersContext)
  if (!context) throw new Error('useAnswers needs an AnswersProvider above it.')
  return context
}
