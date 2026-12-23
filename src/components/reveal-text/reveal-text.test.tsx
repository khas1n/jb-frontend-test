import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RevealText } from './reveal-text'

const getReadingTime = (text: string) => parseFloat(screen.getByText(text).style.getPropertyValue('--reading-time'))

describe('RevealText', () => {
  it('stays one text for a screen reader while it lights up', () => {
    render(<RevealText>I’ll ask you a question.</RevealText>)
    expect(screen.getByText('I’ll ask you a question.').children).toHaveLength(0)
  })

  it('gives a longer text more time to be read', () => {
    render(
      <>
        <RevealText>Short</RevealText>
        <RevealText>A much longer text</RevealText>
      </>,
    )
    expect(getReadingTime('A much longer text')).toBeGreaterThan(getReadingTime('Short'))
  })

  it('waits until it is on the screen before it lights up', () => {
    render(<RevealText isActive={false}>Next story</RevealText>)
    expect(screen.getByText('Next story')).toHaveAttribute('data-active', 'false')
  })
})
