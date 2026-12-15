import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useGameStore } from '~/stores/game'
import { PAIR_COUNT, createDeck, shuffle } from '~/utils/deck'
import type { CardItem } from '~/types/game'

function pickPair(cards: CardItem[], sameRank: boolean): [CardItem, CardItem] {
  const first = cards[0]!
  const second = cards.find((c) => c !== first && (c.rank === first.rank) === sameRank)!
  return [first, second]
}

describe('deck', () => {
  it('has 52 unique cards and 26 pairs', () => {
    const deck = createDeck()
    expect(deck).toHaveLength(52)
    expect(new Set(deck.map((c) => c.uid)).size).toBe(52)
    expect(PAIR_COUNT).toBe(26)
  })

  it('shuffle keeps the cards and does not mutate the source', () => {
    const deck = createDeck()
    const before = deck.map((c) => c.uid)
    const shuffled = shuffle(deck)
    expect(deck.map((c) => c.uid)).toEqual(before)
    expect([...shuffled.map((c) => c.uid)].sort()).toEqual([...before].sort())
  })
})

describe('game store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
  })
  afterEach(() => vi.useRealTimers())

  it('starts the timer on the first flip and counts seconds', () => {
    const store = useGameStore()
    store.newGame()
    expect(store.status).toBe('idle')
    store.flip(store.cards[0]!)
    expect(store.status).toBe('playing')
    vi.advanceTimersByTime(3000)
    expect(store.elapsed).toBe(3)
  })

  it('counts a miss and flips the cards back after the delay', () => {
    const store = useGameStore()
    store.newGame()
    const [a, b] = pickPair(store.cards, false)
    store.flip(a)
    store.flip(b)
    expect(store.verdict).toBe('MISS')
    expect(store.mistakes).toBe(1)
    vi.advanceTimersByTime(1000)
    expect(a.isFlipped).toBe(false)
    expect(b.isFlipped).toBe(false)
  })

  it('hides a matched pair and ignores a third flip while locked', () => {
    const store = useGameStore()
    store.newGame()
    const [a, b] = pickPair(store.cards, true)
    const third = store.cards.find((c) => c !== a && c !== b)!
    store.flip(a)
    store.flip(b)
    store.flip(third)
    expect(third.isFlipped).toBe(false)
    vi.advanceTimersByTime(1000)
    expect(store.verdict).toBe('MATCH')
    expect(a.isMatched && b.isMatched).toBe(true)
  })

  it('pauses the timer and blocks flips while paused', () => {
    const store = useGameStore()
    store.newGame()
    store.flip(store.cards[0]!)
    store.togglePause()
    vi.advanceTimersByTime(5000)
    expect(store.elapsed).toBe(0)
    const other = store.cards[1]!
    store.flip(other)
    expect(other.isFlipped).toBe(false)
    store.togglePause()
    vi.advanceTimersByTime(2000)
    expect(store.elapsed).toBe(2)
  })

  it('clears the game after all 26 pairs and keeps the best time', () => {
    const store = useGameStore()
    store.newGame()
    for (let rank = 1; rank <= 13; rank++) {
      const same = store.cards.filter((c) => c.rank === rank)
      store.flip(same[0]!)
      store.flip(same[1]!)
      vi.advanceTimersByTime(1000)
      store.flip(same[2]!)
      store.flip(same[3]!)
      vi.advanceTimersByTime(1000)
    }
    expect(store.status).toBe('cleared')
    expect(store.bestTime).toBe(store.elapsed)
    expect(store.grade).toBe('GOOD!')
  })

  it('reveals every card on give up and can start a fresh game', () => {
    const store = useGameStore()
    store.newGame()
    store.flip(store.cards[0]!)
    store.giveUp()
    expect(store.status).toBe('gaveUp')
    expect(store.cards.every((c) => c.isFlipped && !c.isMatched)).toBe(true)
    vi.advanceTimersByTime(3000)
    expect(store.elapsed).toBe(0)
    store.newGame()
    expect(store.status).toBe('idle')
    expect(store.cards.some((c) => c.isFlipped)).toBe(false)
  })
})
