'use client'

import type { FC } from 'react'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/** Next.js leaves the focus nowhere after a page change, so this moves it to the new heading. */
export const KeyboardSupport: FC = () => {
  const pathname = usePathname()
  const lastPathname = useRef(pathname)

  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname

    const pageTookFocus = document.activeElement !== document.body
    if (pageTookFocus) return
    const heading = document.querySelector('h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    const root = document.documentElement
    const onKeyDown = ({ key, repeat }: KeyboardEvent) => {
      // :focus-visible also matches a text field after a click, so the styles need to know about Tab.
      if (key === 'Tab') root.dataset.keyboard = ''

      const isOnControl = !document.activeElement?.matches('body, h1')
      if (key === 'Enter' && !repeat && !isOnControl) {
        document.querySelector<HTMLElement>('[data-main-action]')?.click()
      }
    }
    const onPointerDown = () => delete root.dataset.keyboard

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return null
}
