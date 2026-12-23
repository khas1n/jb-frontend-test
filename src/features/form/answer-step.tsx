'use client'

import type { FC } from 'react'
import { useRef, ViewTransition } from 'react'
import { revalidateLogic, useForm } from '@tanstack/react-form'

import { IconButton } from '@/components/icon-button'
import { LoadingIcon, SubmitIcon } from '@/components/icons'
import type { TextInputProps } from '@/components/text-input'
import { TextInput } from '@/components/text-input'
import type { Answers, answersSchema } from '@/features/answers'

import styles from './form.module.css'
import { shake } from './gestures'

export interface AnswerStepProps extends Pick<
  TextInputProps,
  'label' | 'type' | 'name' | 'autoComplete' | 'enterKeyHint'
> {
  prompt: string
  initialValue: string
  schema: (typeof answersSchema.shape)[keyof Answers]
  onChange: (value: string) => void
  onAnswer: (value: string) => Promise<void> | void
  onMistake: (message: string) => void
  isSending?: boolean
}

export const AnswerStep: FC<AnswerStepProps> = ({
  prompt,
  initialValue,
  schema,
  onChange,
  onAnswer,
  onMistake,
  isSending,
  ...inputProps
}) => {
  const formRef = useRef<HTMLFormElement>(null)

  const form = useForm({
    defaultValues: { answer: initialValue },
    validationLogic: revalidateLogic({ mode: 'submit', modeAfterSubmission: 'change' }),
    onSubmit: ({ value }) => onAnswer(value.answer.trim()),
    onSubmitInvalid: ({ value }) => {
      const input = formRef.current?.querySelector('input')
      input?.focus()
      const fieldWithArrow = input?.parentElement
      if (fieldWithArrow) shake(fieldWithArrow)
      onMistake(schema.safeParse(value.answer).error?.issues[0]?.message ?? '')
    },
  })

  return (
    <form
      className={styles.step}
      ref={formRef}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (!form.state.isSubmitting) void form.handleSubmit()
      }}>
      <h1 className={styles.prompt}>{prompt}</h1>

      <form.Field name="answer" validators={{ onDynamic: schema }}>
        {(field) => (
          <ViewTransition name="answer-field">
            <TextInput
              {...inputProps}
              autoFocus
              value={field.state.value}
              onValueChange={(value) => {
                field.handleChange(value)
                onChange(value)
              }}
              onBlur={field.handleBlur}
              error={field.state.meta.errors[0]?.message}
              isReady={schema.safeParse(field.state.value).success}
              action={
                <IconButton data-main-action variant="bare" type="submit" label="Continue">
                  {isSending ? <LoadingIcon /> : <SubmitIcon isReady={schema.safeParse(field.state.value).success} />}
                </IconButton>
              }
            />
          </ViewTransition>
        )}
      </form.Field>
    </form>
  )
}
