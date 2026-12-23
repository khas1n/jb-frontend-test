import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { getAddress, visit } from '@/testing/navigation'

import { NotFoundView } from './not-found-view'

describe('when a visitor opens an address that does not exist', () => {
  it('says so and brings them to the home page', async () => {
    visit('/nothing-here')
    render(<NotFoundView />)
    expect(screen.getByRole('heading')).toHaveTextContent('This page does not exist.')
    await userEvent.click(screen.getByRole('link', { name: 'Go to the home page' }))
    expect(getAddress()).toBe('/')
  })
})
