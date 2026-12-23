import type { FC, ReactNode } from 'react'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { AnswersProvider, useAnswers } from '@/features/answers'
import { getAddress, visit } from '@/testing/navigation'

import { ResultView } from './result-view'

const AnsweredForm: FC<{ children: ReactNode }> = ({ children }) => {
  const { saveAnswers } = useAnswers()
  const [isSent, setIsSent] = useState(false)
  const send = () => {
    saveAnswers({ firstName: 'Ada', email: 'ada@example.com' })
    setIsSent(true)
  }
  return isSent ? children : <button onClick={send}>Send</button>
}

const openResult = async () => {
  visit('/result')
  render(
    <AnswersProvider>
      <AnsweredForm>
        <ResultView />
      </AnsweredForm>
    </AnswersProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Send' }))
}

describe('when both questions are answered', () => {
  it('thanks the visitor by name and says what happens next', async () => {
    await openResult()
    expect(screen.getByRole('heading')).toHaveTextContent('Thanks, Ada! Now, it’s time to get a reality check.')
    expect(screen.getByText('This will take 2-3 minutes.')).toBeVisible()
  })

  it('shows the email, so a typing mistake can still be noticed', async () => {
    await openResult()
    expect(screen.getByText(/ada@example\.com/)).toBeVisible()
  })

  it('goes back to the email question to correct it', async () => {
    await openResult()
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(getAddress()).toBe('/form?step=email')
  })

  it('ends on the home page and keeps its text until the page has changed', async () => {
    await openResult()
    await userEvent.click(screen.getByRole('link', { name: 'Continue' }))
    expect(getAddress()).toBe('/')
    expect(screen.getByRole('heading')).toHaveTextContent('Thanks, Ada!')
  })
})

describe('when the page is opened without answers', () => {
  it('sends the visitor to the form instead of thanking nobody', () => {
    visit('/result')
    render(
      <AnswersProvider>
        <ResultView />
      </AnswersProvider>,
    )
    expect(getAddress()).toBe('/form')
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })
})
