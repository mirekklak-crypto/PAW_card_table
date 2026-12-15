import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Card, HistoryEntry } from '../types/deck'
import * as deckApi from '../services/deckApi'

type DeckContextValue = {
  deckId: string | null
  remaining: number
  tableCards: Card[]
  selectedCodes: string[]
  pileCards: Card[]
  activePile: string
  history: HistoryEntry[]
  loading: boolean
  error: string | null
  setActivePile: (name: string) => void
  clearError: () => void
  toggleSelect: (code: string) => void
  clearSelection: () => void
  newShuffledDeck: (deckCount: number) => Promise<void>
  shuffle: () => Promise<void>
  draw: (count: number) => Promise<void>
  addSelectedToPile: () => Promise<void>
  refreshPile: () => Promise<void>
  drawPile: (count: number) => Promise<void>
  returnToDeck: () => Promise<void>
}

const DeckContext = createContext<DeckContextValue | null>(null)

// dodaj wpis do historii (najnowsze na górze)
function pushHistory(
  setHistory: React.Dispatch<React.SetStateAction<HistoryEntry[]>>,
  action: string,
  detail?: string,
) {
  setHistory((prev) => [
    {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      action,
      detail,
    },
    ...prev,
  ])
}

export function DeckProvider({ children }: { children: ReactNode }) {
  const [deckId, setDeckId] = useState<string | null>(null)
  const [remaining, setRemaining] = useState(0)
  const [tableCards, setTableCards] = useState<Card[]>([])
  const [selectedCodes, setSelectedCodes] = useState<string[]>([])
  const [pileCards, setPileCards] = useState<Card[]>([])
  const [activePile, setActivePile] = useState('hand')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = () => setError(null)

  const toggleSelect = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    )
  }

  const clearSelection = () => setSelectedCodes([])

  // wspólny wrapper: loading + przechwytywanie błędów
  const run = useCallback(async (fn: () => Promise<void>) => {
    setLoading(true)
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Błąd')
    } finally {
      setLoading(false)
    }
  }, [])

  // nowa potasowana talia
  const newShuffledDeck = (deckCount: number) =>
    run(async () => {
      const data = await deckApi.createShuffledDeck(deckCount)
      setDeckId(data.deck_id)
      setRemaining(data.remaining)
      setTableCards([])
      setSelectedCodes([])
      setPileCards([])
      pushHistory(setHistory, 'Nowa talia', `deck_id=${data.deck_id}, count=${deckCount}`)
    })

  // przetasuj istniejącą talię
  const shuffle = () =>
    run(async () => {
      if (!deckId) throw new Error('Najpierw utwórz talię')
      const data = await deckApi.shuffleDeck(deckId)
      setRemaining(data.remaining)
      setTableCards([])
      setSelectedCodes([])
      setPileCards([])
      pushHistory(setHistory, 'Przetasowano talię')
    })

  // dobierz karty z talii na stół
  const draw = (count: number) =>
    run(async () => {
      if (!deckId) throw new Error('Najpierw utwórz talię')
      const data = await deckApi.drawCards(deckId, count)
      setRemaining(data.remaining)
      setTableCards((prev) => [...prev, ...data.cards])
      pushHistory(
        setHistory,
        'Dobierano karty',
        data.cards.map((c) => c.code).join(', '),
      )
    })

  // zaznaczone karty ze stołu → aktywny stos
  const addSelectedToPile = () =>
    run(async () => {
      if (!deckId) throw new Error('Najpierw utwórz talię')
      if (selectedCodes.length === 0) throw new Error('Zaznacz karty na stole')
      const codes = selectedCodes.join(',')
      await deckApi.addToPile(deckId, activePile, codes)
      setTableCards((prev) => prev.filter((c) => !selectedCodes.includes(c.code)))
      setSelectedCodes([])
      const listed = await deckApi.listPile(deckId, activePile)
      setPileCards(listed.piles[activePile]?.cards ?? [])
      setRemaining(listed.remaining)
      pushHistory(setHistory, `Dodano do stosu ${activePile}`, codes)
    })

  // lista kart w aktywnym stosie
  const refreshPile = () =>
    run(async () => {
      if (!deckId) throw new Error('Najpierw utwórz talię')
      const listed = await deckApi.listPile(deckId, activePile)
      setPileCards(listed.piles[activePile]?.cards ?? [])
      setRemaining(listed.remaining)
      pushHistory(setHistory, `Lista stosu ${activePile}`)
    })

  // dobierz ze stosu z powrotem na stół
  const drawPile = (count: number) =>
    run(async () => {
      if (!deckId) throw new Error('Najpierw utwórz talię')
      const data = await deckApi.drawFromPile(deckId, activePile, count)
      const drawn = data.cards ?? []
      setTableCards((prev) => [...prev, ...drawn])
      const listed = await deckApi.listPile(deckId, activePile)
      setPileCards(listed.piles[activePile]?.cards ?? [])
      setRemaining(listed.remaining)
      pushHistory(
        setHistory,
        `Dobierano ze stosu ${activePile}`,
        drawn.map((c) => c.code).join(', '),
      )
    })

  // zwróć karty do talii głównej
  const returnToDeck = () =>
    run(async () => {
      if (!deckId) throw new Error('Najpierw utwórz talię')
      const data = await deckApi.returnCards(deckId)
      setRemaining(data.remaining)
      setTableCards([])
      setSelectedCodes([])
      setPileCards([])
      pushHistory(setHistory, 'Zwrot kart do talii')
    })

  const value = useMemo(
    () => ({
      deckId,
      remaining,
      tableCards,
      selectedCodes,
      pileCards,
      activePile,
      history,
      loading,
      error,
      setActivePile,
      clearError,
      toggleSelect,
      clearSelection,
      newShuffledDeck,
      shuffle,
      draw,
      addSelectedToPile,
      refreshPile,
      drawPile,
      returnToDeck,
    }),
    [
      deckId,
      remaining,
      tableCards,
      selectedCodes,
      pileCards,
      activePile,
      history,
      loading,
      error,
      newShuffledDeck,
      shuffle,
      draw,
      addSelectedToPile,
      refreshPile,
      drawPile,
      returnToDeck,
    ],
  )

  return <DeckContext.Provider value={value}>{children}</DeckContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDeck() {
  const ctx = useContext(DeckContext)
  if (!ctx) throw new Error('useDeck musi być w DeckProvider')
  return ctx
}