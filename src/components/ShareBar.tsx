import { type CSSProperties, useState } from 'react'
import './ShareBar.css'

type ShareBarPiece = {
  key: string
  share: number
  shadeClass: string
}

type ShareBarProps = {
  pieces: ShareBarPiece[]
  label: string
  className?: string
}

type PieceStyle = CSSProperties & { '--piece-share': number }

export function ShareBar({ pieces, label, className }: ShareBarProps) {
  const [firstKeys] = useState(() => new Set(pieces.map(({ key }) => key)))

  return (
    <div className={className ? `share-bar ${className}` : 'share-bar'} role="img" aria-label={label}>
      {pieces.map(({ key, share, shadeClass }) => {
        const style: PieceStyle = { '--piece-share': share }
        const newClass = firstKeys.has(key) ? '' : ' is-new'

        return <span key={key} className={`bar-piece ${shadeClass}${newClass}`} style={style} />
      })}
    </div>
  )
}
