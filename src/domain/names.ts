const NAME_ORDER = new Intl.Collator('he')

export const compareNames = (first: string, second: string) => NAME_ORDER.compare(first, second)
