import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { AppHeader } from './app-header'

describe('AppHeader', () => {
  it('goes back without starting over', async () => {
    const onBack = vi.fn()
    const onRestart = vi.fn()
    render(<AppHeader onBack={onBack} onRestart={onRestart} />)
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onBack).toHaveBeenCalledOnce()
    expect(onRestart).not.toHaveBeenCalled()
  })

  it('starts over without going back', async () => {
    const onBack = vi.fn()
    const onRestart = vi.fn()
    render(<AppHeader onBack={onBack} onRestart={onRestart} />)
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(onRestart).toHaveBeenCalledOnce()
    expect(onBack).not.toHaveBeenCalled()
  })

  it('shows no back button on the first page', () => {
    render(<AppHeader onRestart={vi.fn()} />)
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
  })

  it('names the right button after what it does on this page', () => {
    render(<AppHeader onRestart={vi.fn()} restartLabel="Replay animation" />)
    expect(screen.getByRole('button', { name: 'Replay animation' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()
  })

  it('says whose site this is', () => {
    render(<AppHeader onRestart={vi.fn()} />)
    expect(screen.getByRole('banner')).toContainElement(screen.getByRole('img', { name: 'Juicebox' }))
  })
})
