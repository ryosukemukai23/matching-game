<script setup lang="ts">
const store = useGameStore()

function onGiveUp() {
  if (window.confirm('ARE YOU SURE?')) store.giveUp()
}
</script>

<template>
  <div class="controls">
    <button type="button" class="pause" :disabled="!store.canPause" @click="store.togglePause()">
      {{ store.status === 'paused' ? 'RESUME' : 'PAUSE' }}
    </button>
    <button type="button" class="giveup" :disabled="!store.canGiveUp" @click="onGiveUp">GIVE UP</button>
    <div class="status" :class="store.verdict?.toLowerCase()" role="status">{{ store.verdict }}</div>
    <div class="mistakes">間違えた回数: {{ store.mistakes }}</div>
    <div class="time">TIME:{{ store.elapsed }}s</div>
  </div>
</template>
