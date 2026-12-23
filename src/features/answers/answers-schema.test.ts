import { describe, expect, it } from 'vitest'

import { answersSchema } from './answers-schema'

const { firstName, email } = answersSchema.shape

const getError = (result: { error?: { issues: { message: string }[] } }) => result.error?.issues[0]?.message

describe('when a visitor gives a first name', () => {
  it.each(['Mo', 'X', 'Anne-Marie', "D'Arcy", 'Søren', '美咲', '  Ada  '])('accepts %j', (value) => {
    expect(getError(firstName.safeParse(value))).toBeUndefined()
  })

  it.each(['', '   '])('asks for a name when it is empty: %j', (value) => {
    expect(getError(firstName.safeParse(value))).toBe('Enter your first name.')
  })

  it.each(['123', '!!', '-'])('rejects a name without letters: %j', (value) => {
    expect(getError(firstName.safeParse(value))).toBe('Use at least one letter in your name.')
  })
})

describe('when a visitor gives an email address', () => {
  it.each(['ada@example.com', 'ada+tag@mail.example.co.id', ' ada@example.com '])('accepts %j', (value) => {
    expect(getError(email.safeParse(value))).toBeUndefined()
  })

  it.each(['', '   '])('asks for an email when it is empty: %j', (value) => {
    expect(getError(email.safeParse(value))).toBe('Enter your email address.')
  })

  it.each(['ada', 'ada@', '@example.com', 'ada@example', 'ada@example.', 'a b@example.com', 'a@b@example.com'])(
    'asks for a valid email instead of %j',
    (value) => {
      expect(getError(email.safeParse(value))).toBe('Enter a valid email, like name@example.com.')
    },
  )
})
