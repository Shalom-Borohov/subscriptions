import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { ChoiceGroup } from '../../src/components/ChoiceGroup'

const SIZES = ['small', 'middle', 'large'] as const

function SizeChoice() {
  const [chosen, choose] = useState<(typeof SIZES)[number]>('small')

  return <ChoiceGroup label="גודל" choices={SIZES} chosen={chosen} labelOf={(size) => size} onChoose={choose} />
}

const radio = (name: string) => screen.getByRole('radio', { name })

describe('a choice group', () => {
  it('puts only the chosen radio in the tab order', () => {
    render(<SizeChoice />)

    expect(radio('small')).toHaveAttribute('tabindex', '0')
    expect(radio('middle')).toHaveAttribute('tabindex', '-1')
    expect(radio('large')).toHaveAttribute('tabindex', '-1')
  })

  it('moves and chooses with the arrow keys, left going to the next one in a right-to-left page', () => {
    render(<SizeChoice />)

    fireEvent.keyDown(radio('small'), { key: 'ArrowLeft' })

    expect(radio('middle')).toBeChecked()
    expect(radio('middle')).toHaveFocus()
    expect(radio('middle')).toHaveAttribute('tabindex', '0')

    fireEvent.keyDown(radio('middle'), { key: 'ArrowDown' })
    expect(radio('large')).toBeChecked()

    fireEvent.keyDown(radio('large'), { key: 'ArrowLeft' })
    expect(radio('small')).toBeChecked()

    fireEvent.keyDown(radio('small'), { key: 'ArrowRight' })
    expect(radio('large')).toBeChecked()

    fireEvent.keyDown(radio('large'), { key: 'ArrowUp' })
    expect(radio('middle')).toBeChecked()
    expect(radio('middle')).toHaveFocus()
  })
})
