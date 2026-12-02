import { IonContent, IonPage } from '@ionic/react'
import { BackHeader } from '../../components/BackHeader'
import { COMMON_COPY } from '../../copy/common'
import { HOME_PATH } from '../../navigation/paths'
import { BackupTile } from './BackupTile'
import { SETTINGS_COPY } from './copy'
import { DollarRateTile } from './DollarRateTile'
import { FeedbackTile } from './FeedbackTile'
import { SalaryTile } from './SalaryTile'
import './settings.css'

export function SettingsPage() {
  return (
    <IonPage>
      <BackHeader backPath={HOME_PATH} backText={COMMON_COPY.appName} />
      <IonContent>
        <div className="page-body">
          <h1 className="page-title">{SETTINGS_COPY.title}</h1>
          <div className="settings-stack">
            <SalaryTile />
            <DollarRateTile />
            <BackupTile />
            <FeedbackTile />
            <p className="quiet-text settings-version">{SETTINGS_COPY.version(__APP_VERSION__, __APP_BUILT_AT__)}</p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  )
}
