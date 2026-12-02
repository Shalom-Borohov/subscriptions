import { NAME_MAX_LENGTH } from '../domain/types'

export const NO_AUTOCOMPLETE = 'off'

export const WHOLE_NUMBER_KEYBOARD = 'numeric'

const OFF = 'off'

export const BRAND_NAME_INPUT = {
  autoComplete: NO_AUTOCOMPLETE,
  autoCorrect: OFF,
  autoCapitalize: OFF,
  spellCheck: false,
  maxLength: NAME_MAX_LENGTH,
} as const
