import { fireEvent } from '@testing-library/react'

function last(selector: string) {
  const elements = document.querySelectorAll(selector)
  const element = elements.item(elements.length - 1)

  if (!element) {
    throw new Error(`no element ${selector}`)
  }

  return element
}

function buttonIn(overlay: string, button: string, text: string) {
  const match = Array.from(last(overlay).querySelectorAll(button)).find(
    (element) => element.textContent?.trim() === text,
  )

  if (!match) {
    throw new Error(`no ${overlay} button ${text}`)
  }

  return match
}

type OverlayEvent =
  | 'ionAlertDidPresent'
  | 'ionModalDidPresent'
  | 'ionModalDidDismiss'
  | 'ionActionSheetDidPresent'

const overlayEvent = (name: OverlayEvent) =>
  new Promise((resolve) => {
    document.addEventListener(name, resolve, { once: true })
  })

export const actionSheetShown = () => overlayEvent('ionActionSheetDidPresent')

export const actionSheetButtons = () =>
  Array.from(last('ion-action-sheet').querySelectorAll('.action-sheet-button'), (button) =>
    button.textContent?.trim(),
  )

export const clickActionSheetButton = (text: string) =>
  fireEvent.click(buttonIn('ion-action-sheet', '.action-sheet-button', text))

export const alertShown = () => overlayEvent('ionAlertDidPresent')

export const modalShown = () => overlayEvent('ionModalDidPresent')

export const modalDismissed = () => overlayEvent('ionModalDidDismiss')

export const shownSheetName = () =>
  document.querySelector('ion-modal.show-modal')?.shadowRoot?.querySelector('[role="dialog"]')?.getAttribute('aria-label')

export const alertHeader = () => last('ion-alert .alert-title').textContent

export const alertMessage = () => last('ion-alert .alert-message').textContent

export const alertButtons = () =>
  Array.from(last('ion-alert').querySelectorAll('.alert-button'), (button) => button.textContent?.trim())

export const clickAlertButton = (text: string) => fireEvent.click(buttonIn('ion-alert', '.alert-button', text))

export const toastMessages = () => Array.from(document.querySelectorAll('ion-toast'), (toast) => toast.message)
