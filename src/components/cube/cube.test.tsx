import { act, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { setReducedMotion } from '@/testing/reduced-motion'

import { Cube } from './cube'
import { createCubePlayer } from './cube-player'

vi.mock('./cube-player', () => ({ createCubePlayer: vi.fn(), artboardStyle: {} }))

const player = { destroy: vi.fn() }
const onReady = vi.fn()

const showCube = async () => {
  const view = render(<Cube onReady={onReady} />)
  await act(async () => {})
  return view
}

beforeEach(() => {
  vi.clearAllMocks()
  setReducedMotion(false)
  vi.mocked(createCubePlayer).mockResolvedValue(player as never)
})

describe('Cube', () => {
  it('says nothing to a screen reader, because it is decoration', async () => {
    const { container } = await showCube()
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('gives the page control over its movement once it has loaded', async () => {
    await showCube()
    expect(onReady).toHaveBeenCalledExactlyOnceWith(player)
  })

  it('stops the animation when the visitor leaves the page', async () => {
    const { unmount } = await showCube()
    unmount()
    expect(player.destroy).toHaveBeenCalledOnce()
  })

  it('stays a still image for someone who asked for less motion', async () => {
    setReducedMotion(true)
    await showCube()
    expect(createCubePlayer).not.toHaveBeenCalled()
  })

  it('stays a still image when the animation fails to load', async () => {
    vi.mocked(createCubePlayer).mockRejectedValue(new Error('offline'))
    const { container } = await showCube()
    expect(container.firstChild).toHaveAttribute('data-ready', 'false')
    expect(onReady).not.toHaveBeenCalled()
  })
})
