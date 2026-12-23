import { useEffect } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { CubePlayer } from '@/components/cube'
import { AnswersProvider, useAnswers } from '@/features/answers'
import { getAddress, getHistory, pressBrowserBack, visit } from '@/testing/navigation'

import { FormView } from './form-view'

const cube = vi.hoisted(() => ({ player: undefined as unknown }))

vi.mock('@/components/cube', () => ({
  Cube: ({ onReady }: { onReady: (player: CubePlayer) => void }) => {
    useEffect(() => {
      if (cube.player) onReady(cube.player as CubePlayer)
    }, [onReady])
  },
}))

const SavedAnswers = () => <div data-testid="saved">{JSON.stringify(useAnswers().answers)}</div>

const openForm = (address = '/form') => {
  visit(address)
  render(
    <AnswersProvider>
      <FormView />
      <SavedAnswers />
    </AnswersProvider>,
  )
}

const firstName = () => screen.getByRole('textbox', { name: 'First name' })
const email = () => screen.getByRole('textbox', { name: 'Email address' })
const getSavedAnswers = () => JSON.parse(screen.getByTestId('saved').textContent)

const openEmailQuestion = async () => {
  openForm()
  await userEvent.type(firstName(), 'Ada{Enter}')
}

describe('when the form opens', () => {
  it('asks one question and is ready to type in', () => {
    openForm()
    expect(screen.getByRole('heading')).toHaveTextContent('Type in your first name.')
    expect(screen.getAllByRole('textbox')).toEqual([firstName()])
    expect(firstName()).toHaveFocus()
  })

  it('starts with the name when the address of the email question is opened directly', () => {
    openForm('/form?step=email')
    expect(firstName()).toBeVisible()
    expect(getAddress()).toBe('/form')
  })

  it('goes back to the walkthrough with the back button', async () => {
    openForm()
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(getAddress()).toBe('/walkthrough')
  })
})

describe('when an answer is wrong', () => {
  it('says nothing while the visitor is still typing the first time', async () => {
    openForm()
    await userEvent.type(firstName(), '123')
    expect(firstName()).toBeValid()
  })

  it('explains the mistake after a submit, stays on the question and keeps the cursor in the field', async () => {
    openForm()
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(firstName()).toHaveAccessibleDescription('Enter your first name.')
    expect(firstName()).toHaveFocus()
    expect(getAddress()).toBe('/form')
  })

  it('takes the message away as soon as the answer is right, without another submit', async () => {
    openForm()
    await userEvent.type(firstName(), '{Enter}A')
    expect(firstName()).toBeValid()
    expect(firstName()).toHaveAccessibleDescription('')
  })

  it('explains an incomplete email and keeps what was typed', async () => {
    await openEmailQuestion()
    await userEvent.type(email(), 'ada@example{Enter}')
    expect(email()).toHaveAccessibleDescription('Enter a valid email, like name@example.com.')
    expect(email()).toHaveValue('ada@example')
  })
})

describe('when the name is right', () => {
  it('asks for the email next, with the cursor in the new field', async () => {
    await openEmailQuestion()
    expect(screen.getByRole('heading')).toHaveTextContent('Type in your email address.')
    expect(screen.getAllByRole('textbox')).toEqual([email()])
    expect(email()).toHaveFocus()
  })

  it('leaves out spaces around the name, which a phone keyboard often adds', async () => {
    openForm()
    await userEvent.type(firstName(), '  Ada {Enter}')
    expect(getSavedAnswers().firstName).toBe('Ada')
  })

  it.each([
    ['the back button of the page', () => userEvent.click(screen.getByRole('button', { name: 'Back' }))],
    ['the back button of the browser', () => act(pressBrowserBack)],
  ])('keeps both answers after %s', async (_, goBack) => {
    await openEmailQuestion()
    await userEvent.type(email(), 'ada@')
    await goBack()
    expect(firstName()).toHaveValue('Ada')

    await userEvent.type(firstName(), '{Enter}')
    expect(email()).toHaveValue('ada@')
  })

  it('forgets the answers and returns to the home page after "Start over"', async () => {
    await openEmailQuestion()
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(getSavedAnswers()).toEqual({ firstName: '', email: '' })
    expect(getAddress()).toBe('/')
  })
})

describe('when both answers are right', () => {
  it('saves them and opens the result', async () => {
    await openEmailQuestion()
    await userEvent.type(email(), 'ada@example.com{Enter}')
    expect(getSavedAnswers()).toEqual({ firstName: 'Ada', email: 'ada@example.com' })
    expect(getAddress()).toBe('/result')
  })

  describe('and the cube still turns', () => {
    let finishTurn = () => {}

    beforeEach(() => {
      const turn = new Promise<void>((resolve) => {
        finishTurn = resolve
      })
      cube.player = { turnTo: () => turn, follow: vi.fn(), nudge: vi.fn(), speak: vi.fn(), destroy: vi.fn() }
      return () => {
        cube.player = undefined
      }
    })

    it('tells screen readers that the answers are on their way, and waits with the result', async () => {
      await openEmailQuestion()
      await userEvent.type(email(), 'ada@example.com{Enter}')
      expect(screen.getByText('Sending your answers.')).toHaveRole('status')
      expect(getAddress()).toBe('/form?step=email')

      await act(async () => finishTurn())
      expect(getAddress()).toBe('/result')
    })

    it('sends the answers once, also when Enter is pressed again', async () => {
      await openEmailQuestion()
      await userEvent.type(email(), 'ada@example.com{Enter}{Enter}{Enter}')
      await act(async () => finishTurn())
      expect(getHistory()).toEqual(['/form', '/form?step=email', '/result'])
    })
  })
})
