import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AnswersProvider } from '@/features/answers'
import { getAddress, visit } from '@/testing/navigation'

import { SLIDES } from './slides'
import { WalkthroughView } from './walkthrough-view'

const goOn = () => userEvent.click(screen.getByRole('button', { name: 'Continue' }))
const goBack = () => userEvent.click(screen.getByRole('button', { name: 'Back' }))
const getReadableStories = () => SLIDES.filter((text) => !screen.getByText(text).closest('[inert]'))

beforeEach(() => {
  // jsdom has no layout, and the slider needs a width to move.
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(390)
  visit('/walkthrough')
  render(
    <AnswersProvider>
      <WalkthroughView />
    </AnswersProvider>,
  )
})

describe('when the walkthrough opens', () => {
  it('offers only the first story to a screen reader, although the others are on the page', () => {
    expect(getReadableStories()).toEqual([SLIDES[0]])
  })

  it('announces nothing until the visitor moves', () => {
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('returns to the home page with the back button', async () => {
    await goBack()
    expect(getAddress()).toBe('/')
  })
})

describe('when the visitor goes on', () => {
  it('shows the next story and announces it with its place in the row', async () => {
    await goOn()
    expect(getReadableStories()).toEqual([SLIDES[1]])
    expect(screen.getByRole('status')).toHaveTextContent(`Step 2 of 3. ${SLIDES[1]}`)
  })

  it('goes back one story, and does not leave the walkthrough', async () => {
    await goOn()
    await goBack()
    expect(getReadableStories()).toEqual([SLIDES[0]])
    expect(getAddress()).toBe('/walkthrough')
  })
})

describe('when the last story is reached', () => {
  beforeEach(async () => {
    await goOn()
    await goOn()
  })

  it('replaces "Continue" with "Get started", and keeps the focus for someone who uses the keyboard', () => {
    expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Get started' })).toHaveFocus()
  })

  it('opens the form', async () => {
    await userEvent.click(screen.getByRole('link', { name: 'Get started' }))
    expect(getAddress()).toBe('/form')
  })
})
