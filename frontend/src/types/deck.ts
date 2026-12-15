export type Card = {
    code: string
    image: string
    images?: {
        svg: string
        png: string
    }
    value: string
    suit: string
}

export type DeckResponse = {
    success: boolean
    deck_id: string
    shuffled?: boolean
    remaining: number
}

export type DrawResponse = DeckResponse & {
    cards: Card[]
}

export type PileInfo = {
    remaining: number
    cards?: Card[]
}

export type PileResponse = DeckResponse & {
    piles: Record<string, PileInfo>
    cards?: Card[]
}

// wpis lokalnej historii operacji na FE
export type HistoryEntry = { 
    id: string
    at: string
    action: string
    detail?: string
}

