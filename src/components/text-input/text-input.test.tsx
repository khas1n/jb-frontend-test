import type { FC } from 'react'
import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { TextInputProps } from './text-input'
import { TextInput } from './text-input'

const Example: FC<Partial<TextInputProps>> = (props) => {
  const [value, setValue] = useState('')
  return <TextInput label="First name" value={value} onValueChange={setValue} {...props} />
}

const field = () => screen.getByRole('textbox')

describe('TextInput', () => {
  it('shows what is typed and keeps its name after the placeholder is gone', async () => {
    render(<Example />)
    await userEvent.type(field(), 'Ada')
    expect(field()).toHaveValue('Ada')
    expect(field()).toHaveAccessibleName('First name')
  })

  it('asks the phone for a keyboard with @ when it needs an email', () => {
    render(<Example type="email" />)
    expect(field()).toHaveAttribute('type', 'email')
  })

  describe('with a mistake', () => {
    it('reads the message together with the field', () => {
      render(<Example error="Enter your first name." />)
      expect(field()).toBeInvalid()
      expect(field()).toHaveAccessibleDescription('Enter your first name.')
    })

    it('is quiet again once the mistake is gone', () => {
      const { rerender } = render(<Example error="Enter your first name." />)
      rerender(<Example />)
      expect(field()).toBeValid()
      expect(field()).toHaveAccessibleDescription('')
    })
  })

  describe('on a phone, where a normal focus scrolls the question off the screen', () => {
    it('takes the focus without a scroll when the page opens', () => {
      const focus = vi.spyOn(HTMLElement.prototype, 'focus')
      render(<Example autoFocus />)
      expect(field()).toHaveFocus()
      expect(focus.mock.calls).toEqual([[{ preventScroll: true }]])
    })

    it('takes the focus without a scroll after a tap', () => {
      render(<Example />)
      const focus = vi.spyOn(HTMLElement.prototype, 'focus')
      fireEvent.pointerUp(field())
      expect(field()).toHaveFocus()
      expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    })
  })
})
