import { IonContent, IonPage, useIonRouter } from '@ionic/react'
import { useRef, useState } from 'react'
import { PlusIcon, SettingsIcon } from '../../components/icons'
import { holdKeyboard } from '../../components/keyboardHold'
import { useMessageToast } from '../../components/useMessageToast'
import { COMMON_COPY } from '../../copy/common'
import { useRecords } from '../../data/hooks'
import { SETTINGS_PATH } from '../../navigation/paths'
import { HOME_COPY } from './copy'
import { HomeContent } from './HomeContent'
import { NewSubscriptionSheet } from './NewSubscriptionSheet'
import './home.css'

const NEW_SUBSCRIPTION_BUTTON_ID = 'new-subscription-button'

const ABOVE_NEW_SUBSCRIPTION_BUTTON = { position: 'bottom', positionAnchor: NEW_SUBSCRIPTION_BUTTON_ID } as const

export function HomePage() {
  const records = useRecords()
  const router = useIonRouter()
  const toast = useMessageToast(ABOVE_NEW_SUBSCRIPTION_BUTTON)
  const [isSheetOpen, setSheetOpen] = useState(false)
  const savedMessage = useRef<string>(undefined)

  function openSheet() {
    holdKeyboard()
    setSheetOpen(true)
  }

  function closeAfterSave(name: string, isEnded: boolean) {
    savedMessage.current = isEnded ? HOME_COPY.addedToEnded(name) : COMMON_COPY.added(name)
    setSheetOpen(false)
  }

  function sheetClosed() {
    const message = savedMessage.current

    savedMessage.current = undefined
    setSheetOpen(false)

    if (message !== undefined) {
      void toast(message)
    }
  }

  return (
    <IonPage>
      <IonContent>
        <div className="page-body has-floating-button">
          <header className="home-title-row">
            <h1 className="home-title">{COMMON_COPY.appName}</h1>
            <button
              type="button"
              className="round-button home-settings"
              aria-label={COMMON_COPY.settings}
              onClick={() => router.push(SETTINGS_PATH)}
            >
              <SettingsIcon />
            </button>
          </header>
          {records && <HomeContent records={records} />}
        </div>
      </IonContent>
      <button
        id={NEW_SUBSCRIPTION_BUTTON_ID}
        type="button"
        className="primary-button floating-button"
        onClick={openSheet}
      >
        <PlusIcon />
        {HOME_COPY.newSubscription}
      </button>
      <NewSubscriptionSheet isOpen={isSheetOpen} onClose={sheetClosed} onSaved={closeAfterSave} />
    </IonPage>
  )
}
