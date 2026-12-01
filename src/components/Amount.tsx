import { spokenAmount } from '../copy/formats'

type AmountProps = {
  text: string
  className?: string
}

export function Amount({ text, className }: AmountProps) {
  const spoken = spokenAmount(text)
  const classes = className ? `amount ${className}` : 'amount'

  if (spoken === text) {
    return (
      <span className={classes}>
        <span dir="ltr">{text}</span>
      </span>
    )
  }

  return (
    <span className={classes}>
      <span dir="ltr" aria-hidden="true">
        {text}
      </span>
      <span className="visually-hidden">{spoken}</span>
    </span>
  )
}
