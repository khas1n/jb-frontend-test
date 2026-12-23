import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import { getAddress, visit } from '@/testing/navigation'

import { HomeView } from './home-view'

beforeEach(() => {
  visit('/')
  render(<HomeView />)
})

describe('when a visitor arrives', () => {
  it('says what the site offers', () => {
    expect(screen.getByRole('heading')).toHaveTextContent(
      'Compare your thoughts on technology with current industry opinions.',
    )
  })

  it('offers one next step, which opens the walkthrough', async () => {
    await userEvent.click(screen.getByRole('link', { name: 'Get a reality check' }))
    expect(getAddress()).toBe('/walkthrough')
  })

  it('has no back button, because this is the first page', () => {
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
  })
})

describe('when the opinions are read aloud', () => {
  it('reads whole sentences, although every word is animated on its own', () => {
    const opinions = screen.getAllByRole('listitem').map((item) => item.textContent)
    expect(screen.getByRole('list', { name: 'Industry opinions' })).toBeVisible()
    expect(opinions).toHaveLength(5)
    expect(opinions[1]).toBe('AI can’t replace creativity')
  })
})
