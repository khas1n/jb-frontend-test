'use client'

import { useRouter } from 'next/navigation'

import { useAnswers } from './answers-provider'

export function useStartOver(): () => void {
  const router = useRouter()
  const { clearAnswers } = useAnswers()

  return () => {
    clearAnswers()
    router.push('/', { transitionTypes: ['back'] })
  }
}
