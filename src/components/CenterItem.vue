<script setup lang="ts">
defineProps<{ title: string; content?: string }>();
</script>

<template>
  <li class="iztro-palace-center-item">
    <label>{{ title }}：</label>
    <span>{{ content }}</span>
  </li>
</template>
