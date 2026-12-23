import type { FC } from 'react'
import { ViewTransition } from 'react'

import { IconButton } from '@/components/icon-button'
import { ArrowLeftIcon, Logo, RefreshIcon } from '@/components/icons'

import styles from './app-header.module.css'

export interface AppHeaderProps {
  onBack?: () => void
  onRestart: () => void
  restartLabel?: string
}

export const AppHeader: FC<AppHeaderProps> = ({ onBack, onRestart, restartLabel = 'Start over' }) => (
  <ViewTransition name="header" share="header" default="none">
    <header className={styles.header}>
      <div className={styles.start}>
        {onBack && (
          <IconButton label="Back" onClick={onBack}>
            <ArrowLeftIcon />
          </IconButton>
        )}
      </div>
      <Logo />
      <IconButton label={restartLabel} onClick={onRestart}>
        <RefreshIcon />
      </IconButton>
    </header>
  </ViewTransition>
)
