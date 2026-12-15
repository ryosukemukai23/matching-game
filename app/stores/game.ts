import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { CardItem, GameStatus, Verdict } from '~/types/game'
import { PAIR_COUNT, createDeck, shuffle } from '~/utils/deck'

const REVEAL_MS = 1000
const BEST_KEY = 'matching-game:best-time'
export const MISS_LIMIT = 30

export const useGameStore = defineStore('game', () => {
  const cards = ref<CardItem[]>([])
  const status = ref<GameStatus>('idle')
  const elapsed = ref(0)
  const mistakes = ref(0)
  const matches = ref(0)
  const verdict = ref<Verdict | null>(null)
  const bestTime = ref<number | null>(null)
  const picked = ref<CardItem[]>([])

  let ticker: ReturnType<typeof setInterval> | undefined
  let revealTimer: ReturnType<typeof setTimeout> | undefined

  const isLocked = computed(() => picked.value.length >= 2)
  const canPlay = computed(() => status.value === 'idle' || status.value === 'playing')
  const canPause = computed(() => status.value === 'playing' || status.value === 'paused')
  const canGiveUp = computed(() => ['idle', 'playing', 'paused'].includes(status.value))
  const grade = computed(() => (mistakes.value < MISS_LIMIT ? 'GOOD!' : 'BAD!'))

  function startTicker() {
    stopTicker()
    ticker = setInterval(() => {
      elapsed.value++
    }, 1000)
  }

  function stopTicker() {
    clearInterval(ticker)
    ticker = undefined
  }

  function clearReveal() {
    clearTimeout(revealTimer)
    revealTimer = undefined
  }

  // Stops every timer. Call on unmount so nothing keeps running in the background.
  function dispose() {
    stopTicker()
    clearReveal()
  }

  function newGame() {
    dispose()
    cards.value = shuffle(createDeck())
    status.value = 'idle'
    elapsed.value = 0
    mistakes.value = 0
    matches.value = 0
    verdict.value = null
    picked.value = []
  }

  function flip(card: CardItem) {
    if (!canPlay.value || isLocked.value || card.isFlipped || card.isMatched) return

    if (status.value === 'idle') {
      status.value = 'playing'
      startTicker()
    }

    card.isFlipped = true
    picked.value.push(card)
    if (picked.value.length === 2) judge()
  }

  function judge() {
    const [a, b] = picked.value
    if (!a || !b) return

    const isMatch = a.rank === b.rank
    verdict.value = isMatch ? 'MATCH' : 'MISS'
    if (!isMatch) mistakes.value++

    revealTimer = setTimeout(() => settle(isMatch), REVEAL_MS)
  }

  function settle(isMatch: boolean) {
    revealTimer = undefined
    const [a, b] = picked.value
    if (!a || !b) return

    if (isMatch) {
      a.isMatched = true
      b.isMatched = true
      matches.value++
    } else {
      a.isFlipped = false
      b.isFlipped = false
    }
    picked.value = []

    if (matches.value === PAIR_COUNT) finish()
  }

  function finish() {
    stopTicker()
    status.value = 'cleared'
    if (bestTime.value === null || elapsed.value < bestTime.value) {
      bestTime.value = elapsed.value
      saveBest()
    }
  }

  function togglePause() {
    if (status.value === 'playing') {
      status.value = 'paused'
      stopTicker()
    } else if (status.value === 'paused') {
      status.value = 'playing'
      startTicker()
    }
  }

  function giveUp() {
    if (!canGiveUp.value) return
    dispose()
    picked.value = []
    for (const card of cards.value) {
      card.isMatched = false
      card.isFlipped = true
    }
    status.value = 'gaveUp'
  }

  // localStorage only exists in the browser, so call this from onMounted.
  function loadBest() {
    try {
      const raw = localStorage.getItem(BEST_KEY)
      const value = raw === null ? Number.NaN : Number(raw)
      bestTime.value = Number.isFinite(value) ? value : null
    } catch {
      bestTime.value = null
    }
  }

  function saveBest() {
    try {
      if (bestTime.value !== null) localStorage.setItem(BEST_KEY, String(bestTime.value))
    } catch {
      // Storage can be blocked (private mode etc.). The game works without it.
    }
  }

  return {
    cards,
    status,
    elapsed,
    mistakes,
    verdict,
    bestTime,
    canPause,
    canGiveUp,
    grade,
    newGame,
    flip,
    togglePause,
    giveUp,
    loadBest,
    dispose,
  }
})
