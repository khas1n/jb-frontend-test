import type { ComponentProps, FC, ReactNode } from 'react'
import { Field, FieldError, FieldLabel } from '@ui-sdk/react/field'
import { Input } from '@ui-sdk/react/input'

import { hidden } from '@/components/visually-hidden'

import styles from './text-input.module.css'

export interface TextInputProps extends Pick<
  ComponentProps<'input'>,
  'name' | 'autoComplete' | 'autoFocus' | 'enterKeyHint' | 'onBlur'
> {
  label: string
  type?: 'text' | 'email'
  value: string
  onValueChange: (value: string) => void
  error?: string
  isReady?: boolean
  action?: ReactNode
}

/** Without preventScroll, iOS pushes everything above the field off the screen. */
const focusInPlace = (input: HTMLInputElement | null) => input?.focus({ preventScroll: true })

export const TextInput: FC<TextInputProps> = ({
  label,
  type = 'text',
  error,
  isReady,
  action,
  name,
  autoFocus,
  ...inputProps
}) => (
  <Field className={styles.field} name={name} invalid={Boolean(error)}>
    <FieldLabel className={hidden.visuallyHidden}>{label}</FieldLabel>
    <div className={styles.control}>
      <Input
        ref={autoFocus ? focusInPlace : undefined}
        className={styles.input}
        type={type}
        placeholder={label}
        data-ready={isReady}
        onPointerUp={({ currentTarget }) => focusInPlace(currentTarget)}
        {...inputProps}
      />
      {action && <div className={styles.action}>{action}</div>}
    </div>
    {error && (
      <FieldError match className={styles.error}>
        {error}
      </FieldError>
    )}
  </Field>
)
