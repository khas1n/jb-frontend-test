import { vi } from 'vitest'

export const setReducedMotion = (isReduced: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === `(prefers-reduced-motion: ${isReduced ? 'reduce' : 'no-preference'})`,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }))
