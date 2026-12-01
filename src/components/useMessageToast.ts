import { type ToastOptions, useIonToast } from '@ionic/react'

const TOAST_DURATION_MS = 2500

type ToastPlacement = Pick<ToastOptions, 'position' | 'positionAnchor'>

const AT_TOP: ToastPlacement = { position: 'top' }

export function useMessageToast(placement: ToastPlacement = AT_TOP) {
  const [presentToast, dismissToast] = useIonToast()

  return async (message: string) => {
    await dismissToast()

    return presentToast({ message, duration: TOAST_DURATION_MS, ...placement })
  }
}
