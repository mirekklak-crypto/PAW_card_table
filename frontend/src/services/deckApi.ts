import axios from 'axios'
import type { DeckResponse, DrawResponse, PileResponse } from '../types/deck'

const API_BASE = 'https://deckofcardsapi.com'

// klient Axios (bez klucza API – API publiczne)
const api = axios.create({
    baseURL: API_BASE,
})

// centralna obsługa błędów HTTP
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.error ||
            error.message ||
            'Nieznany błąd API'
            return Promise.reject(new Error(message))
    },
)

// 1) GET /api/deck/new/
export async function createDeck(): Promise<DeckResponse> {
  const { data } = await api.get<DeckResponse>('/api/deck/new/')
  return data
}

// 2) GET /api/deck/new/shuffle/?deck_count=
export async function createShuffledDeck(deckCount = 1): Promise<DeckResponse> {
  const { data } = await api.get<DeckResponse>('/api/deck/new/shuffle/', {
    params: { deck_count: deckCount },
  })
  return data
}

// 3) GET /api/deck/{deck_id}/draw/?count=
export async function drawCards(deckId: string, count = 1): Promise<DrawResponse> {
  const { data } = await api.get<DrawResponse>(`/api/deck/${deckId}/draw/`, {
    params: { count },
  })
  return data
}

// 4) GET /api/deck/{deck_id}/shuffle/
export async function shuffleDeck(deckId: string): Promise<DeckResponse> {
  const { data } = await api.get<DeckResponse>(`/api/deck/${deckId}/shuffle/`)
  return data
}

// 5) GET /api/deck/{deck_id}/pile/{pile_name}/add/?cards=
export async function addToPile(
  deckId: string,
  pileName: string,
  cards: string,
): Promise<PileResponse> {
  const { data } = await api.get<PileResponse>(
    `/api/deck/${deckId}/pile/${pileName}/add/`,
    { params: { cards } },
  )
  return data
}

// 6) GET /api/deck/{deck_id}/pile/{pile_name}/list/
export async function listPile(deckId: string, pileName: string): Promise<PileResponse> {
  const { data } = await api.get<PileResponse>(
    `/api/deck/${deckId}/pile/${pileName}/list/`,
  )
  return data
}

// 7) GET /api/deck/{deck_id}/pile/{pile_name}/draw/?count=
export async function drawFromPile(
  deckId: string,
  pileName: string,
  count = 1,
): Promise<PileResponse> {
  const { data } = await api.get<PileResponse>(
    `/api/deck/${deckId}/pile/${pileName}/draw/`,
    { params: { count } },
  )
  return data
}

// 8) GET /api/deck/{deck_id}/return/
export async function returnCards(deckId: string): Promise<DeckResponse> {
  const { data } = await api.get<DeckResponse>(`/api/deck/${deckId}/return/`)
  return data
}