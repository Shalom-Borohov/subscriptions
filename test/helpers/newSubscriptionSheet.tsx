import { IonApp } from '@ionic/react'
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { RecordsProvider } from '../../src/data/RecordsProvider'
import { NewSubscriptionSheet } from '../../src/pages/home/NewSubscriptionSheet'

export function openSheet() {
  const onSaved = vi.fn()

  render(
    <IonApp>
      <RecordsProvider>
        <NewSubscriptionSheet isOpen onClose={() => {}} onSaved={onSaved} />
      </RecordsProvider>
    </IonApp>,
  )

  return onSaved
}

export const nameField = () => screen.findByLabelText('שם')

export const priceField = () => screen.getByLabelText('מחיר')

export const saveButton = () => screen.getByRole('button', { name: 'שמירה' })

export async function typeNameAndPrice(name: string, price: string) {
  fireEvent.change(await nameField(), { target: { value: name } })
  fireEvent.change(priceField(), { target: { value: price } })
}
