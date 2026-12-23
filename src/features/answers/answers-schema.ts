import { z } from 'zod'

const LETTER_IN_ANY_ALPHABET = /\p{L}/u

// Loose on purpose: only a real email can prove that an address exists.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/

export const answersSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'Enter your first name.')
    .regex(LETTER_IN_ANY_ALPHABET, 'Use at least one letter in your name.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address.')
    .regex(EMAIL_PATTERN, 'Enter a valid email, like name@example.com.'),
})

export type Answers = z.infer<typeof answersSchema>
