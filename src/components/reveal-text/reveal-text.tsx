import type { CSSProperties, FC } from 'react'

import { SECONDS_PER_CHARACTER } from '@/components/cube'

import styles from './reveal-text.module.css'

export interface RevealTextProps {
  children: string
  isActive?: boolean
}

/** Lights up with a moving gradient, so the text stays in one piece for screen readers. */
export const RevealText: FC<RevealTextProps> = ({ children, isActive = true }) => (
  <span
    className={styles.text}
    data-active={isActive}
    style={{ '--reading-time': `${children.length * SECONDS_PER_CHARACTER}s` } as CSSProperties}>
    {children}
  </span>
)
