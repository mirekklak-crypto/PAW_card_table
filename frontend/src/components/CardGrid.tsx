import type { Card } from '../types/deck'

type Props = {
  cards: Card[]
  selectedCodes?: string[]
  onToggle?: (code: string) => void
}

// siatka kart; klik = zaznaczenie (jeśli podano onToggle)
export default function CardGrid({ cards, selectedCodes = [], onToggle }: Props) {
  if (cards.length === 0) {
    return <p className="text-muted">Brak kart.</p>
  }

  return (
    <div className="d-flex flex-wrap gap-2">
      {cards.map((card) => {
        const selected = selectedCodes.includes(card.code)
        return (
          <button
            key={card.code + card.image}
            type="button"
            className={`btn p-1 ${selected ? 'btn-primary' : 'btn-light'}`}
            onClick={() => onToggle?.(card.code)}
            disabled={!onToggle}
            title={`${card.value} of ${card.suit}`}
          >
            <img src={card.image} alt={card.code} height={100} />
          </button>
        )
      })}
    </div>
  )
}