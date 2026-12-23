import type { FC } from 'react'
import { Button as UiButton, type ButtonProps as UiButtonProps } from '@ui-sdk/react/button'
import clsx from 'clsx'

import styles from './button.module.css'

export interface ButtonProps extends Omit<UiButtonProps, 'className' | 'style'> {
  variant?: 'accent' | 'outline' | 'light'
}

/** The main action of a screen. KeyboardSupport presses it on Enter. */
export const Button: FC<ButtonProps> = ({ variant = 'accent', ...props }) => (
  <UiButton data-main-action className={clsx(styles.button, styles[variant])} {...props} />
)
