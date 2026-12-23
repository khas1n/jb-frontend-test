'use client'

import type { FC } from 'react'
import { useEffect } from 'react'

declare global {
  interface Document {
    /** Not yet in the types of TypeScript, and missing in older browsers. */
    readonly activeViewTransition?: ViewTransition | null
  }
}

/** While a page change plays, the browser shows pictures of the page, and a click on a picture gets lost. */
function passClickOn({ target, clientX, clientY }: MouseEvent) {
  const transition = document.activeViewTransition
  if (!transition || target !== document.documentElement) return
  transition.skipTransition()
  document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('a, button')?.click()
}

/** Ends a page change early when the visitor clicks, so nobody has to wait for it. */
export const TransitionClicks: FC = () => {
  useEffect(() => {
    window.addEventListener('click', passClickOn)
    return () => window.removeEventListener('click', passClickOn)
  }, [])

  return null
}
