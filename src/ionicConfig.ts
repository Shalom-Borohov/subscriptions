import type { setupIonicReact } from '@ionic/react'
import { COMMON_COPY } from './copy/common'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const prefersReducedMotion = typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches

export const IONIC_CONFIG: Parameters<typeof setupIonicReact>[0] = {
  mode: 'ios',
  backButtonText: COMMON_COPY.back,
  animated: !prefersReducedMotion,
}
