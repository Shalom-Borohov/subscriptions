import { screen } from '@testing-library/react'
import { expect } from 'vitest'

export function expectElementsInOrder(elements: Element[]) {
  elements.slice(1).forEach((element, index) => {
    expect(elements[index].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
}

export async function expectInOrder(texts: string[]) {
  expectElementsInOrder(await Promise.all(texts.map((text) => screen.findByText(text))))
}
