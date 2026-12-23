import type { FC, ReactNode } from 'react'
import { ViewTransition } from 'react'

const DIRECTIONS = { forward: 'page-forward', back: 'page-back', default: 'none' }

export interface PageTransitionProps {
  children: ReactNode
}

export const PageTransition: FC<PageTransitionProps> = ({ children }) => (
  <ViewTransition enter={DIRECTIONS} exit={DIRECTIONS} default="none">
    {children}
  </ViewTransition>
)
