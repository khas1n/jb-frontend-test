import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { IconButton } from './icon-button'

describe('IconButton', () => {
  it('says what it does to someone who cannot see the icon', () => {
    render(<IconButton label="Start over" />)
    expect(screen.getByRole('button')).toHaveAccessibleName('Start over')
  })

  it.each([
    ['a click', () => userEvent.click(screen.getByRole('button'))],
    ['Tab and Enter', () => userEvent.keyboard('{Tab}{Enter}')],
  ])('does its action once with %s', async (_, press) => {
    const onClick = vi.fn()
    render(<IconButton label="Start over" onClick={onClick} />)
    await press()
    expect(onClick).toHaveBeenCalledOnce()
  })
})
