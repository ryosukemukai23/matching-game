<script setup lang="ts">
const store = useGameStore()

const isOpen = computed(() => store.status === 'cleared' || store.status === 'gaveUp')
const restart = useTemplateRef<HTMLButtonElement>('restart')

// Move focus into the result so keyboard users can start the next game right away.
watch(isOpen, async (open) => {
  if (!open) return
  await nextTick()
  restart.value?.focus()
})
</script>

<template>
  <div v-if="isOpen" class="result" role="dialog" aria-label="結果">
    <template v-if="store.status === 'cleared'">
      <p>COMPLETE!</p>
      <p>TIME: {{ store.elapsed }}s</p>
      <p>MISS: {{ store.mistakes }}</p>
      <p>{{ store.grade }}</p>
      <p v-if="store.bestTime !== null">BEST: {{ store.bestTime }}s</p>
    </template>
    <p v-else>THANK YOU!</p>
    <button ref="restart" type="button" @click="store.newGame()">NEW GAME</button>
  </div>
</template>
