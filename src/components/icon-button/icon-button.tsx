import type { FC } from 'react'
import { Button as UiButton, type ButtonProps as UiButtonProps } from '@ui-sdk/react/button'
import clsx from 'clsx'

import styles from './icon-button.module.css'

export interface IconButtonProps extends Omit<UiButtonProps, 'className' | 'style' | 'aria-label'> {
  variant?: 'subtle' | 'bare'
  label: string
}

export const IconButton: FC<IconButtonProps> = ({ label, variant = 'subtle', ...props }) => (
  <UiButton className={clsx(styles.iconButton, styles[variant])} aria-label={label} {...props} />
)
