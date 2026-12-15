<script setup lang="ts">
import type { CardItem } from '~/types/game'
import { BACK_IMAGE, describeCard } from '~/utils/deck'

const props = defineProps<{ card: CardItem }>()
const emit = defineEmits<{ flip: [card: CardItem] }>()

const label = computed(() => (props.card.isFlipped ? describeCard(props.card) : '裏向きのカード'))
</script>

<template>
  <button
    type="button"
    class="card"
    :class="{ flipped: card.isFlipped, hidden: card.isMatched }"
    :aria-label="label"
    @click="emit('flip', card)"
  >
    <img :src="card.isFlipped ? card.image : BACK_IMAGE" alt="" draggable="false" />
  </button>
</template>
