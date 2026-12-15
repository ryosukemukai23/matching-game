export type Suit = 'clubs' | 'diamonds' | 'hearts' | 'spades'

export type GameStatus = 'idle' | 'playing' | 'paused' | 'cleared' | 'gaveUp'

export type Verdict = 'MATCH' | 'MISS'

export interface CardItem {
  uid: string
  rank: number
  suit: Suit
  image: string
  isFlipped: boolean
  isMatched: boolean
}
