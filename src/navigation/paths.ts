export const HOME_PATH = '/'

export const SETTINGS_PATH = '/settings'

export const HISTORY_PATH = '/history'

export const ENDED_PATH = '/ended'

const SUBSCRIPTIONS_PATH = '/subscriptions'

export const SUBSCRIPTION_ROUTE = `${SUBSCRIPTIONS_PATH}/:subscriptionId`

export const subscriptionPath = (subscriptionId: string) => `${SUBSCRIPTIONS_PATH}/${encodeURIComponent(subscriptionId)}`
