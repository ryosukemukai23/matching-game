<script setup lang="ts">
const store = useGameStore()
</script>

<template>
  <div class="board" role="group" aria-label="カード盤面">
    <GameCard v-for="card in store.cards" :key="card.uid" :card="card" @flip="store.flip" />
  </div>
</template>
