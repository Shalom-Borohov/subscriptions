const FIRST_STRONG_ISOLATE = String.fromCodePoint(0x2068)

const POP_DIRECTIONAL_ISOLATE = String.fromCodePoint(0x2069)

export const isolated = (name: string) => `${FIRST_STRONG_ISOLATE}${name}${POP_DIRECTIONAL_ISOLATE}`
