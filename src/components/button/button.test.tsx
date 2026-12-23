import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'

describe('Button', () => {
  it.each([
    ['a click', () => userEvent.click(screen.getByRole('button'))],
    ['Tab and Enter', () => userEvent.keyboard('{Tab}{Enter}')],
    ['Tab and Space', () => userEvent.keyboard('{Tab} ')],
  ])('does its action once with %s', async (_, press) => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Continue</Button>)
    await press()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is a real link when it opens a page, so it can also be opened in a new tab', () => {
    render(<Button render={<a href="/form" />}>Get started</Button>)
    expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '/form')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
