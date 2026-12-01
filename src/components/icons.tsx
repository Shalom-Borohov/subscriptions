import type { ReactNode } from 'react'

type SolidIconProps = {
  size: number
  viewBox?: string
  children: ReactNode
}

const VIEW_BOX = '0 0 24 24'

const CHEVRON_VIEW_BOX = '0 0 12 20'

const REMOVE_ICON_SIZE = 16

const CHEVRON_ICON_SIZE = 14

const ACTION_ICON_SIZE = 20

function SolidIcon({ size, viewBox = VIEW_BOX, children }: SolidIconProps) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="currentColor" aria-hidden="true">
      {children}
    </svg>
  )
}

const SETTINGS_ICON_SIZE = 24

const MORE_ICON_SIZE = 24

export const MoreIcon = () => (
  <SolidIcon size={MORE_ICON_SIZE}>
    <circle cx="5" cy="12" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="19" cy="12" r="2" />
  </SolidIcon>
)

export const SettingsIcon = () => (
  <SolidIcon size={SETTINGS_ICON_SIZE}>
    <path
      fillRule="evenodd"
      d="M10.3 3.4h3.4l.5 2.6a7.6 7.6 0 0 1 1.9 1.1l2.5-.9 1.7 2.9-2 1.8a7.7 7.7 0 0 1 0 2.2l2 1.8-1.7 2.9-2.5-.9a7.6 7.6 0 0 1-1.9 1.1l-.5 2.6h-3.4l-.5-2.6a7.6 7.6 0 0 1-1.9-1.1l-2.5.9-1.7-2.9 2-1.8a7.7 7.7 0 0 1 0-2.2l-2-1.8 1.7-2.9 2.5.9a7.6 7.6 0 0 1 1.9-1.1zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z"
    />
  </SolidIcon>
)

export const RemoveIcon = () => (
  <SolidIcon size={REMOVE_ICON_SIZE}>
    <path d="M5.6 3.5 12 9.9l6.4-6.4a1.5 1.5 0 0 1 2.1 2.1L14.1 12l6.4 6.4a1.5 1.5 0 0 1-2.1 2.1L12 14.1l-6.4 6.4a1.5 1.5 0 0 1-2.1-2.1L9.9 12 3.5 5.6a1.5 1.5 0 0 1 2.1-2.1z" />
  </SolidIcon>
)

const ROUND_BUTTON_ICON_SIZE = 18

export const PlusIcon = () => (
  <SolidIcon size={ROUND_BUTTON_ICON_SIZE} viewBox="0 0 12 12">
    <rect x="5" y="0" width="2" height="12" rx="1" />
    <rect x="0" y="5" width="12" height="2" rx="1" />
  </SolidIcon>
)

export const ChevronIcon = () => (
  <SolidIcon size={CHEVRON_ICON_SIZE} viewBox={CHEVRON_VIEW_BOX}>
    <path d="M10.4 1.2a1.6 1.6 0 0 0-2.3 0L.7 8.7a1.8 1.8 0 0 0 0 2.6l7.4 7.5a1.6 1.6 0 0 0 2.3-2.3L4 10l6.4-6.5a1.6 1.6 0 0 0 0-2.3z" />
  </SolidIcon>
)

export const ShareIcon = () => (
  <SolidIcon size={ACTION_ICON_SIZE}>
    <path d="M12 2.6a1 1 0 0 1 .7.3l3.5 3.5a1 1 0 0 1-1.4 1.4L13 6v8a1 1 0 1 1-2 0V6L9.2 7.8a1 1 0 0 1-1.4-1.4l3.5-3.5a1 1 0 0 1 .7-.3zM6 10h2a1 1 0 1 1 0 2H7v7h10v-7h-1a1 1 0 1 1 0-2h2a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z" />
  </SolidIcon>
)

export const ImportIcon = () => (
  <SolidIcon size={ACTION_ICON_SIZE}>
    <path d="M12 3a1 1 0 0 1 1 1v8l1.8-1.8a1 1 0 0 1 1.4 1.4l-3.5 3.5a1 1 0 0 1-1.4 0l-3.5-3.5a1 1 0 0 1 1.4-1.4L11 12V4a1 1 0 0 1 1-1zM6 10h1a1 1 0 1 1 0 2v7h10v-7a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z" />
  </SolidIcon>
)

export const ChatIcon = () => (
  <SolidIcon size={ACTION_ICON_SIZE}>
    <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7.6l-4.2 3.4A.8.8 0 0 1 6 19.8V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
  </SolidIcon>
)
