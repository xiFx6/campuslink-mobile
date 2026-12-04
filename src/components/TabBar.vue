<template>
  <nav class="tabbar">
    <RouterLink v-for="t in tabs" :key="t.path" :to="t.path" class="tab"
      :class="{ active: route.path === t.path }">
      <span class="ico">{{ t.ico }}</span>
      <span class="label">{{ t.label }}</span>
    </RouterLink>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
const tabs = [
  { path: '/home', ico: '🏠', label: '首页' },
  { path: '/circle', ico: '💬', label: '圈子' },
  { path: '/idle', ico: '📦', label: '闲置' },
  { path: '/crowdfund', ico: '🎁', label: '文创' },
  { path: '/activity', ico: '📅', label: '活动' },
  { path: '/profile', ico: '👤', label: '我的' }
]
</script>

<style scoped>
.tabbar {
  position: absolute; left: 0; right: 0; bottom: 0;
  height: 70px; background: #fff; border-top: 1px solid var(--line);
  display: flex; align-items: center; padding-bottom: 10px; z-index: 20;
}
.tab {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px;
  font-size: 11px; color: var(--text-3);
}
.tab .ico { font-size: 21px; line-height: 1; }
.tab.active { color: var(--primary); font-weight: 600; }
</style>
