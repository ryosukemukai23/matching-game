<script setup lang="ts">
import { BACK_IMAGE, createDeck } from '~/utils/deck'

const store = useGameStore()

onMounted(() => {
  store.loadBest()
  store.newGame()

  // Preload every face so a card never flashes blank when it is first flipped.
  for (const src of [BACK_IMAGE, ...createDeck().map((card) => card.image)]) {
    new Image().src = src
  }
})

onBeforeUnmount(() => store.dispose())
</script>

<template>
  <main class="app">
    <GameBoard />
    <GameControls />
    <GameResult />
  </main>
</template>
