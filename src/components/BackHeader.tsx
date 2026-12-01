import { IonBackButton, IonButtons, IonHeader, IonToolbar } from '@ionic/react'
import type { ReactNode } from 'react'

type BackHeaderProps = {
  backPath: string
  backText: string
  end?: ReactNode
  onBack?: () => void
}

export function BackHeader({ backPath, backText, end, onBack }: BackHeaderProps) {
  const ownBack = onBack ? { onClick: onBack } : {}

  return (
    <IonHeader className="ion-no-border">
      <IonToolbar>
        <IonButtons slot="start">
          <IonBackButton defaultHref={backPath} text={backText} {...ownBack} />
        </IonButtons>
        {end && <IonButtons slot="end">{end}</IonButtons>}
      </IonToolbar>
    </IonHeader>
  )
}
