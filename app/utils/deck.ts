import type { CardItem, Suit } from '~/types/game'

export const SUITS: readonly Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
export const RANK_COUNT = 13
// Two cards of the same rank make a pair, so 52 cards = 26 pairs.
export const PAIR_COUNT = (SUITS.length * RANK_COUNT) / 2
export const BACK_IMAGE = "img/card_back.png"

const RANK_NAMES: Record<number, string> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }
const SUIT_NAMES: Record<Suit, string> = {
  clubs: 'クラブ',
  diamonds: 'ダイヤ',
  hearts: 'ハート',
  spades: 'スペード',
}

export function createDeck(): CardItem[] {
  return SUITS.flatMap((suit) =>
    Array.from({ length: RANK_COUNT }, (_, i) => {
      const rank = i + 1
      return {
        uid: `${rank}_of_${suit}`,
        rank,
        suit,
        image: `img/cards/${rank}_of_${suit}.svg`,
        isFlipped: false,
        isMatched: false,
      }
    }),
  )
}

// Fisher-Yates. The old `sort(() => 0.5 - Math.random())` is biased and mutated the source array.
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

export function describeCard(card: Pick<CardItem, 'rank' | 'suit'>): string {
  return `${SUIT_NAMES[card.suit]}の${RANK_NAMES[card.rank] ?? card.rank}`
}
