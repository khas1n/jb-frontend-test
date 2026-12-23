import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

import { setReducedMotion } from '@/testing/reduced-motion'

vi.mock('next/navigation', () => import('@/testing/navigation'))
vi.mock('next/link', async () => ({ default: (await import('@/testing/navigation')).TestLink }))
vi.mock('next/image', () => ({ default: () => null }))

// The page has to work without motion, and jsdom cannot draw the cube.
beforeEach(() => setReducedMotion(true))
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
