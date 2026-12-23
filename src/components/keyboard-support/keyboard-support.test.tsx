import type { FC } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useRouter, visit } from '@/testing/navigation'

import { KeyboardSupport } from './keyboard-support'

const onContinue = vi.fn()

const Page: FC = () => (
  <>
    <KeyboardSupport />
    <h1>How it works</h1>
    <button>Back</button>
    <input aria-label="First name" />
    <button data-main-action onClick={onContinue}>
      Continue
    </button>
  </>
)

const openNextPage = () => act(() => useRouter().push('/walkthrough'))

beforeEach(() => {
  onContinue.mockClear()
  visit('/')
  render(<Page />)
})

describe('when Enter is pressed', () => {
  it('continues, although nothing has the focus', async () => {
    await userEvent.keyboard('{Enter}')
    expect(onContinue).toHaveBeenCalledOnce()
  })

  it('leaves Enter to the control that has the focus', async () => {
    screen.getByRole('button', { name: 'Back' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(onContinue).not.toHaveBeenCalled()
  })

  it('does not rush through the pages while the key is held down', () => {
    fireEvent.keyDown(document.body, { key: 'Enter' })
    fireEvent.keyDown(document.body, { key: 'Enter', repeat: true })
    expect(onContinue).toHaveBeenCalledOnce()
  })
})

describe('when the page changes', () => {
  it('moves the focus to the new heading, so a screen reader reads the new page', () => {
    openNextPage()
    expect(screen.getByRole('heading')).toHaveFocus()
  })

  it('does not take the focus from a field that is ready to type in', () => {
    screen.getByRole('textbox').focus()
    openNextPage()
    expect(screen.getByRole('textbox')).toHaveFocus()
  })
})

describe('when the visitor switches between keyboard and mouse', () => {
  it('shows the focus ring after Tab and hides it again after a click', async () => {
    await userEvent.tab()
    expect(document.documentElement).toHaveAttribute('data-keyboard')

    fireEvent.pointerDown(document.body)
    expect(document.documentElement).not.toHaveAttribute('data-keyboard')
  })
})
