import { IonApp, IonRouterOutlet } from '@ionic/react'
import { IonReactHashRouter } from '@ionic/react-router'
import { Route } from 'react-router-dom'
import { UpdateBar } from './appUpdate/UpdateBar'
import { RecordsProvider } from './data/RecordsProvider'
import { ENDED_PATH, HISTORY_PATH, HOME_PATH, SETTINGS_PATH, SUBSCRIPTION_ROUTE } from './navigation/paths'
import { HistoryPage } from './pages/history/HistoryPage'
import { EndedPage } from './pages/home/EndedPage'
import { HomePage } from './pages/home/HomePage'
import { SettingsPage } from './pages/settings/SettingsPage'
import { SubscriptionPage } from './pages/subscription/SubscriptionPage'
import { RecoveryBoundary } from './recovery/RecoveryBoundary'

export function AppRoutes() {
  return (
    <>
      <IonRouterOutlet>
        <Route path={HOME_PATH} element={<HomePage />} />
        <Route path={SUBSCRIPTION_ROUTE} element={<SubscriptionPage />} />
        <Route path={HISTORY_PATH} element={<HistoryPage />} />
        <Route path={ENDED_PATH} element={<EndedPage />} />
        <Route path={SETTINGS_PATH} element={<SettingsPage />} />
      </IonRouterOutlet>
      <UpdateBar />
    </>
  )
}

export function App() {
  return (
    <RecoveryBoundary>
      <IonApp>
        <RecordsProvider>
          <IonReactHashRouter>
            <AppRoutes />
          </IonReactHashRouter>
        </RecordsProvider>
      </IonApp>
    </RecoveryBoundary>
  )
}
